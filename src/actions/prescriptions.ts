"use server";

import { revalidatePath } from "next/cache";
import { memoryDb, getDb } from "@/db";
import { prescriptions as prescriptionsTable, patients as patientsTable } from "@/db/schema";
import { eq, desc, ilike, or } from "drizzle-orm";
import { Prescription, PrescriptionWithPatient, MedicineItem } from "@/types/prescription";

export async function getPrescriptionsAction(): Promise<PrescriptionWithPatient[]> {
  const db = getDb();

  if (db) {
    try {
      const rows = await db
        .select({
          prescription: prescriptionsTable,
          patient: patientsTable,
        })
        .from(prescriptionsTable)
        .leftJoin(patientsTable, eq(prescriptionsTable.patient_id, patientsTable.id))
        .orderBy(desc(prescriptionsTable.important), desc(prescriptionsTable.created_at));

      return rows.map(({ prescription, patient }) => ({
        ...prescription,
        medicines_json: Array.isArray(prescription.medicines_json) ? prescription.medicines_json : [],
        tags: Array.isArray(prescription.tags) ? prescription.tags : [],
        created_at: prescription.created_at.toISOString(),
        patient: patient
          ? {
              id: patient.id,
              name: patient.name,
              age: patient.age,
              gender: patient.gender,
              phone: patient.phone,
            }
          : undefined,
      }));
    } catch (err) {
      console.warn("DB query failed, falling back to memory:", err);
    }
  }

  const prescs = memoryDb.getPrescriptions();
  return prescs.map((pr) => {
    const patient = memoryDb.getPatientById(pr.patient_id);
    return {
      ...pr,
      patient: patient
        ? {
            id: patient.id,
            name: patient.name,
            age: patient.age,
            gender: patient.gender,
            phone: patient.phone,
          }
        : undefined,
    };
  });
}

export async function getPrescriptionByIdAction(id: string): Promise<PrescriptionWithPatient | null> {
  const db = getDb();

  if (db) {
    try {
      const rows = await db
        .select({
          prescription: prescriptionsTable,
          patient: patientsTable,
        })
        .from(prescriptionsTable)
        .leftJoin(patientsTable, eq(prescriptionsTable.patient_id, patientsTable.id))
        .where(eq(prescriptionsTable.id, id))
        .limit(1);

      if (rows.length > 0) {
        const { prescription, patient } = rows[0];
        return {
          ...prescription,
          medicines_json: Array.isArray(prescription.medicines_json) ? prescription.medicines_json : [],
          tags: Array.isArray(prescription.tags) ? prescription.tags : [],
          created_at: prescription.created_at.toISOString(),
          patient: patient
            ? {
                id: patient.id,
                name: patient.name,
                age: patient.age,
                gender: patient.gender,
                phone: patient.phone,
              }
            : undefined,
        };
      }
    } catch (err) {
      console.warn("DB query failed:", err);
    }
  }

  const pr = memoryDb.getPrescriptionById(id);
  if (!pr) return null;
  const patient = memoryDb.getPatientById(pr.patient_id);
  return {
    ...pr,
    patient: patient
      ? {
          id: patient.id,
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
        }
      : undefined,
  };
}

export async function savePrescriptionAction(data: {
  patient_id: string;
  image_url: string;
  raw_ocr: string;
  corrected_text: string;
  ai_summary: string;
  medicines_json: MedicineItem[];
  doctor_notes?: string;
  tags?: string[];
  important?: boolean;
  ocr_confidence?: number;
}): Promise<Prescription> {
  const db = getDb();

  if (db) {
    try {
      const [inserted] = await db
        .insert(prescriptionsTable)
        .values({
          patient_id: data.patient_id,
          image_url: data.image_url,
          raw_ocr: data.raw_ocr,
          corrected_text: data.corrected_text,
          ai_summary: data.ai_summary,
          medicines_json: data.medicines_json,
          doctor_notes: data.doctor_notes || null,
          tags: data.tags || [],
          important: Boolean(data.important),
          ocr_confidence: data.ocr_confidence ?? null,
        })
        .returning();

      revalidatePath("/dashboard");
      revalidatePath(`/patients/${data.patient_id}`);
      revalidatePath("/prescriptions");

      return {
        ...inserted,
        medicines_json: Array.isArray(inserted.medicines_json) ? inserted.medicines_json : [],
        tags: Array.isArray(inserted.tags) ? inserted.tags : [],
        created_at: inserted.created_at.toISOString(),
      };
    } catch (err) {
      console.warn("DB insert failed, falling back to memory:", err);
    }
  }

  const created = memoryDb.createPrescription({
    patient_id: data.patient_id,
    image_url: data.image_url,
    raw_ocr: data.raw_ocr,
    corrected_text: data.corrected_text,
    ai_summary: data.ai_summary,
    medicines_json: data.medicines_json,
    doctor_notes: data.doctor_notes || null,
    tags: data.tags || [],
    important: Boolean(data.important),
    ocr_confidence: data.ocr_confidence ?? 90,
  });

  revalidatePath("/dashboard");
  revalidatePath(`/patients/${data.patient_id}`);
  revalidatePath("/prescriptions");

  return created;
}

export async function updatePrescriptionAction(
  id: string,
  data: Partial<{
    corrected_text: string;
    ai_summary: string;
    medicines_json: MedicineItem[];
    doctor_notes: string;
    tags: string[];
    important: boolean;
  }>
): Promise<Prescription | null> {
  const db = getDb();

  if (db) {
    try {
      const [updated] = await db
        .update(prescriptionsTable)
        .set({
          ...(data.corrected_text !== undefined ? { corrected_text: data.corrected_text } : {}),
          ...(data.ai_summary !== undefined ? { ai_summary: data.ai_summary } : {}),
          ...(data.medicines_json !== undefined ? { medicines_json: data.medicines_json } : {}),
          ...(data.doctor_notes !== undefined ? { doctor_notes: data.doctor_notes } : {}),
          ...(data.tags !== undefined ? { tags: data.tags } : {}),
          ...(data.important !== undefined ? { important: data.important } : {}),
        })
        .where(eq(prescriptionsTable.id, id))
        .returning();

      revalidatePath(`/prescriptions/${id}`);
      revalidatePath("/dashboard");
      return {
        ...updated,
        medicines_json: Array.isArray(updated.medicines_json) ? updated.medicines_json : [],
        tags: Array.isArray(updated.tags) ? updated.tags : [],
        created_at: updated.created_at.toISOString(),
      };
    } catch (err) {
      console.warn("DB update failed:", err);
    }
  }

  const updated = memoryDb.updatePrescription(id, data);
  revalidatePath(`/prescriptions/${id}`);
  revalidatePath("/dashboard");
  return updated;
}

export async function toggleImportantAction(id: string): Promise<boolean> {
  const db = getDb();

  if (db) {
    try {
      const current = await db
        .select({ important: prescriptionsTable.important, patient_id: prescriptionsTable.patient_id })
        .from(prescriptionsTable)
        .where(eq(prescriptionsTable.id, id))
        .limit(1);

      if (current.length > 0) {
        const nextVal = !current[0].important;
        await db
          .update(prescriptionsTable)
          .set({ important: nextVal })
          .where(eq(prescriptionsTable.id, id));

        revalidatePath(`/prescriptions/${id}`);
        revalidatePath(`/patients/${current[0].patient_id}`);
        revalidatePath("/dashboard");
        return nextVal;
      }
    } catch (err) {
      console.warn("DB toggle failed:", err);
    }
  }

  const nextVal = memoryDb.toggleImportant(id);
  const presc = memoryDb.getPrescriptionById(id);
  if (presc) {
    revalidatePath(`/prescriptions/${id}`);
    revalidatePath(`/patients/${presc.patient_id}`);
    revalidatePath("/dashboard");
  }
  return nextVal;
}

export async function deletePrescriptionAction(id: string): Promise<boolean> {
  const db = getDb();

  if (db) {
    try {
      await db.delete(prescriptionsTable).where(eq(prescriptionsTable.id, id));
      revalidatePath("/dashboard");
      revalidatePath("/prescriptions");
      return true;
    } catch (err) {
      console.warn("DB delete failed:", err);
    }
  }

  const success = memoryDb.deletePrescription(id);
  revalidatePath("/dashboard");
  revalidatePath("/prescriptions");
  return success;
}

export async function searchPrescriptionsAction(query: string): Promise<PrescriptionWithPatient[]> {
  const q = query.trim().toLowerCase();
  const all = await getPrescriptionsAction();
  if (!q) return all;

  return all.filter((pr) => {
    const patName = pr.patient?.name.toLowerCase() || "";
    const patPhone = pr.patient?.phone.toLowerCase() || "";
    const summary = pr.ai_summary?.toLowerCase() || "";
    const raw = pr.raw_ocr?.toLowerCase() || "";
    const corrected = pr.corrected_text?.toLowerCase() || "";
    const notes = pr.doctor_notes?.toLowerCase() || "";
    const tagsMatch = pr.tags?.some((t) => t.toLowerCase().includes(q));
    const medsMatch = pr.medicines_json?.some(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.dosage.toLowerCase().includes(q) ||
        m.frequency.toLowerCase().includes(q)
    );

    return (
      patName.includes(q) ||
      patPhone.includes(q) ||
      summary.includes(q) ||
      raw.includes(q) ||
      corrected.includes(q) ||
      notes.includes(q) ||
      tagsMatch ||
      medsMatch
    );
  });
}
