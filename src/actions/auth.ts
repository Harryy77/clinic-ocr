"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users as usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  SESSION_COOKIE_NAME,
  getCurrentUser,
} from "@/lib/auth";
import { SafeUser } from "@/types/user";

export async function loginAction(formData: {
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string; user?: SafeUser }> {
  const email = formData.email.trim().toLowerCase();
  const password = formData.password;

  if (!email || !password) {
    return { success: false, error: "Please provide both email and password." };
  }

  const db = getDb();
  let userRecord: typeof usersTable.$inferSelect | null = null;

  if (db) {
    try {
      const rows = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1);

      if (rows.length > 0) {
        userRecord = rows[0];
      }
    } catch (e) {
      console.warn("DB login lookup error:", e);
    }
  }

  // Fallback / Default admin check if DB lookup failed or memory mode
  if (!userRecord && email === "admin@clinicocr.com") {
    if (password === "admin123") {
      const token = await signSessionToken({
        userId: "admin-master-id",
        name: "Dr. Admin (Clinic Owner)",
        email: "admin@clinicocr.com",
        role: "admin",
      });

      const cookieStore = await cookies();
      cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60, // 30 days
      });

      return {
        success: true,
        user: {
          id: "admin-master-id",
          name: "Dr. Admin (Clinic Owner)",
          email: "admin@clinicocr.com",
          role: "admin",
          created_at: new Date().toISOString(),
        },
      };
    }
  }

  if (!userRecord) {
    return { success: false, error: "Invalid email or password." };
  }

  const isMatch = await verifyPassword(password, userRecord.password_hash);
  if (!isMatch) {
    return { success: false, error: "Invalid email or password." };
  }

  const token = await signSessionToken({
    userId: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    role: userRecord.role as any,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });

  return {
    success: true,
    user: {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role as any,
      created_at: userRecord.created_at.toISOString(),
    },
  };
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}

export async function getCurrentUserAction(): Promise<SafeUser | null> {
  return getCurrentUser();
}
