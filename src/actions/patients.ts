"use server";

import { revalidatePath } from "next/cache";
import { memoryDb, getDb } from "@/db";
import { patients as patientsTable, prescriptions as prescriptionsTable } from "@/db/schema";
import { eq, ilike, or, desc, count } from "drizzle-orm";
import { CreatePatientInput, Patient, PatientWithPrescriptions } from "@/types/patient";

export async function getPatientsAction(): Promise<PatientWithPrescriptions[]> {
  const db = getDb();

  if (db) {
    try {
      const allPatients = await db.select().from(patientsTable).orderBy(desc(patientsTable.created_at));
      const patientList: PatientWithPrescriptions[] = [];

      for (const p of allPatients) {
        const presc = await db
          .select()
          .from(prescriptionsTable)
          .where(eq(prescriptionsTable.patient_id, p.id))
          .orderBy(desc(prescriptionsTable.created_at));

        patientList.push({
          id: p.id,
          name: p.name,
          age: p.age,
          gender: p.gender,
          phone: p.phone,
          created_at: p.created_at.toISOString(),
          prescriptions: presc.map((pr) => ({
            ...pr,
            medicines_json: Array.isArray(pr.medicines_json) ? pr.medicines_json : [],
            tags: Array.isArray(pr.tags) ? pr.tags : [],
            created_at: pr.created_at.toISOString(),
          })),
          prescriptionCount: presc.length,
          lastVisit: presc.length > 0 ? presc[0].created_at.toISOString() : p.created_at.toISOString(),
        });
      }
      return patientList;
    } catch (err) {
      console.warn("DB query failed, using memory DB:", err);
    }
  }

  // Memory fallback
  const patients = memoryDb.getPatients();
  return patients.map((p) => {
    const prescs = memoryDb.getPrescriptionsByPatientId(p.id);
    return {
      ...p,
      prescriptions: prescs,
      prescriptionCount: prescs.length,
      lastVisit: prescs.length > 0 ? prescs[0].created_at : p.created_at,
    };
  });
}

export async function getPatientByIdAction(id: string): Promise<PatientWithPrescriptions | null> {
  const db = getDb();

  if (db) {
    try {
      const res = await db.select().from(patientsTable).where(eq(patientsTable.id, id)).limit(1);
      if (res.length > 0) {
        const p = res[0];
        const prescs = await db
          .select()
          .from(prescriptionsTable)
          .where(eq(prescriptionsTable.patient_id, p.id))
          .orderBy(desc(prescriptionsTable.important), desc(prescriptionsTable.created_at));

        return {
          id: p.id,
          name: p.name,
          age: p.age,
          gender: p.gender,
          phone: p.phone,
          created_at: p.created_at.toISOString(),
          prescriptions: prescs.map((pr) => ({
            ...pr,
            medicines_json: Array.isArray(pr.medicines_json) ? pr.medicines_json : [],
            tags: Array.isArray(pr.tags) ? pr.tags : [],
            created_at: pr.created_at.toISOString(),
          })),
          prescriptionCount: prescs.length,
          lastVisit: prescs.length > 0 ? prescs[0].created_at.toISOString() : p.created_at.toISOString(),
        };
      }
    } catch (err) {
      console.warn("DB query failed:", err);
    }
  }

  const p = memoryDb.getPatientById(id);
  if (!p) return null;
  const prescs = memoryDb.getPrescriptionsByPatientId(id);
  return {
    ...p,
    prescriptions: prescs,
    prescriptionCount: prescs.length,
    lastVisit: prescs.length > 0 ? prescs[0].created_at : p.created_at,
  };
}

export async function createPatientAction(input: CreatePatientInput): Promise<Patient> {
  const db = getDb();

  if (db) {
    try {
      const [inserted] = await db
        .insert(patientsTable)
        .values({
          name: input.name.trim(),
          age: Number(input.age),
          gender: input.gender,
          phone: input.phone.trim(),
        })
        .returning();

      revalidatePath("/patients");
      revalidatePath("/dashboard");
      return {
        id: inserted.id,
        name: inserted.name,
        age: inserted.age,
        gender: inserted.gender,
        phone: inserted.phone,
        created_at: inserted.created_at.toISOString(),
      };
    } catch (err) {
      console.warn("DB insert failed, using memory DB:", err);
    }
  }

  const p = memoryDb.createPatient(input);
  revalidatePath("/patients");
  revalidatePath("/dashboard");
  return p;
}

export async function updatePatientAction(
  id: string,
  input: Partial<CreatePatientInput>
): Promise<Patient | null> {
  const db = getDb();

  if (db) {
    try {
      const [updated] = await db
        .update(patientsTable)
        .set({
          ...(input.name ? { name: input.name.trim() } : {}),
          ...(input.age !== undefined ? { age: Number(input.age) } : {}),
          ...(input.gender ? { gender: input.gender } : {}),
          ...(input.phone ? { phone: input.phone.trim() } : {}),
        })
        .where(eq(patientsTable.id, id))
        .returning();

      revalidatePath(`/patients/${id}`);
      revalidatePath("/patients");
      revalidatePath("/dashboard");

      return {
        id: updated.id,
        name: updated.name,
        age: updated.age,
        gender: updated.gender,
        phone: updated.phone,
        created_at: updated.created_at.toISOString(),
      };
    } catch (err) {
      console.warn("DB update failed:", err);
    }
  }

  const updated = memoryDb.updatePatient(id, input);
  revalidatePath(`/patients/${id}`);
  revalidatePath("/patients");
  revalidatePath("/dashboard");
  return updated;
}

export async function deletePatientAction(id: string): Promise<boolean> {
  const db = getDb();

  if (db) {
    try {
      await db.delete(patientsTable).where(eq(patientsTable.id, id));
      revalidatePath("/patients");
      revalidatePath("/dashboard");
      return true;
    } catch (err) {
      console.warn("DB delete failed:", err);
    }
  }

  const success = memoryDb.deletePatient(id);
  revalidatePath("/patients");
  revalidatePath("/dashboard");
  return success;
}

export async function searchPatientsAction(query: string): Promise<Patient[]> {
  const q = query.trim().toLowerCase();
  if (!q) return getPatientsAction();

  const db = getDb();
  if (db) {
    try {
      const res = await db
        .select()
        .from(patientsTable)
        .where(
          or(
            ilike(patientsTable.name, `%${q}%`),
            ilike(patientsTable.phone, `%${q}%`)
          )
        )
        .orderBy(desc(patientsTable.created_at));

      return res.map((p) => ({
        id: p.id,
        name: p.name,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
        created_at: p.created_at.toISOString(),
      }));
    } catch (err) {
      console.warn("DB search failed:", err);
    }
  }

  const all = memoryDb.getPatients();
  return all.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.gender.toLowerCase().includes(q)
  );
}
