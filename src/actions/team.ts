"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { users as usersTable } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { SafeUser, CreateTeamMemberInput, UpdateTeamMemberInput } from "@/types/user";

export async function getTeamMembersAction(): Promise<SafeUser[]> {
  await requireAdmin();

  const db = getDb();
  if (db) {
    try {
      const rows = await db
        .select({
          id: usersTable.id,
          name: usersTable.name,
          email: usersTable.email,
          role: usersTable.role,
          created_at: usersTable.created_at,
        })
        .from(usersTable)
        .orderBy(desc(usersTable.created_at));

      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role as any,
        created_at: r.created_at.toISOString(),
      }));
    } catch (e) {
      console.warn("Error fetching team members:", e);
    }
  }

  // Fallback admin
  return [
    {
      id: "admin-master-id",
      name: "Dr. Admin (Clinic Owner)",
      email: "admin@clinicocr.com",
      role: "admin",
      created_at: new Date().toISOString(),
    },
  ];
}

export async function createTeamMemberAction(
  data: CreateTeamMemberInput
): Promise<{ success: boolean; error?: string; user?: SafeUser }> {
  await requireAdmin();

  const email = data.email.trim().toLowerCase();
  const name = data.name.trim();
  const password = data.password.trim();
  const role = data.role || "staff";

  if (!name || !email || !password) {
    return { success: false, error: "Please fill in all required fields." };
  }

  if (password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }

  const db = getDb();
  if (!db) {
    return { success: false, error: "Database not connected." };
  }

  try {
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (existing.length > 0) {
      return { success: false, error: "A user with this email already exists." };
    }

    const password_hash = await hashPassword(password);

    const [created] = await db
      .insert(usersTable)
      .values({
        name,
        email,
        password_hash,
        role,
      })
      .returning();

    revalidatePath("/team");
    return {
      success: true,
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role as any,
        created_at: created.created_at.toISOString(),
      },
    };
  } catch (err: any) {
    console.error("Create team member error:", err);
    return { success: false, error: err.message || "Failed to create team member." };
  }
}

export async function updateTeamMemberAction(
  id: string,
  data: UpdateTeamMemberInput
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const db = getDb();
  if (!db) return { success: false, error: "Database not connected." };

  try {
    const updateValues: Partial<typeof usersTable.$inferInsert> = {};

    if (data.name) updateValues.name = data.name.trim();
    if (data.email) updateValues.email = data.email.trim().toLowerCase();
    if (data.role) updateValues.role = data.role;
    if (data.password && data.password.trim().length >= 6) {
      updateValues.password_hash = await hashPassword(data.password.trim());
    }

    await db.update(usersTable).set(updateValues).where(eq(usersTable.id, id));

    revalidatePath("/team");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update team member." };
  }
}

export async function deleteTeamMemberAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const db = getDb();
  if (!db) return { success: false, error: "Database not connected." };

  try {
    await db.delete(usersTable).where(eq(usersTable.id, id));
    revalidatePath("/team");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to delete team member." };
  }
}
