"use server";

import { revalidatePath } from "next/cache";
import { memoryDb, getDb } from "@/db";
import { prescriptions as prescriptionsTable, patients as patientsTable } from "@/db/schema";
import { eq, desc, ilike, or } from "drizzle-orm";
import { Prescription, PrescriptionWithPatient, MedicineItem } from "@/types/prescription";

function safeJsonArray<T = any>(val: any): T[] {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
      if (parsed) return [parsed];
    } catch (e) {}
  }
  return [];
}

function safeIsoString(dateVal: any): string {
  if (!dateVal) return new Date().toISOString();
  if (dateVal instanceof Date) return dateVal.toISOString();
  try {
    return new Date(dateVal).toISOString();
  } catch (e) {
    return new Date().toISOString();
  }
}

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
        medicines_json: safeJsonArray(prescription.medicines_json),
        tags: safeJsonArray<string>(prescription.tags),
        created_at: safeIsoString(prescription.created_at),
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
  if (!id) return null;
  const cleanId = id.trim();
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
        .where(eq(prescriptionsTable.id, cleanId))
        .limit(1);

      if (rows.length > 0) {
        const { prescription, patient } = rows[0];
        return {
          ...prescription,
          medicines_json: safeJsonArray(prescription.medicines_json),
          tags: safeJsonArray<string>(prescription.tags),
          created_at: safeIsoString(prescription.created_at),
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

  const pr = memoryDb.getPrescriptionById(cleanId);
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
          ocr_confidence: data.ocr_confidence ?? 0.85,
        })
        .returning();

      revalidatePath(`/patients/${data.patient_id}`);
      revalidatePath("/patients");
      revalidatePath("/dashboard");
      revalidatePath("/");

      return {
        ...inserted,
        medicines_json: safeJsonArray(inserted.medicines_json),
        tags: safeJsonArray<string>(inserted.tags),
        created_at: safeIsoString(inserted.created_at),
      };
    } catch (err) {
      console.warn("DB insert prescription failed, using memory DB:", err);
    }
  }

  const saved = memoryDb.createPrescription({
    ...data,
    doctor_notes: data.doctor_notes || undefined,
    tags: data.tags || [],
    important: Boolean(data.important),
    ocr_confidence: data.ocr_confidence ?? 0.85,
  });
  revalidatePath(`/patients/${data.patient_id}`);
  revalidatePath("/patients");
  revalidatePath("/dashboard");
  revalidatePath("/");
  return saved;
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
      const updateData: any = {};
      if (data.corrected_text !== undefined) updateData.corrected_text = data.corrected_text;
      if (data.ai_summary !== undefined) updateData.ai_summary = data.ai_summary;
      if (data.medicines_json !== undefined) updateData.medicines_json = data.medicines_json;
      if (data.doctor_notes !== undefined) updateData.doctor_notes = data.doctor_notes;
      if (data.tags !== undefined) updateData.tags = data.tags;
      if (data.important !== undefined) updateData.important = data.important;

      const [updated] = await db
        .update(prescriptionsTable)
        .set(updateData)
        .where(eq(prescriptionsTable.id, id))
        .returning();

      revalidatePath(`/prescriptions/${id}`);
      revalidatePath(`/patients/${updated.patient_id}`);
      revalidatePath("/patients");
      revalidatePath("/dashboard");
      revalidatePath("/");

      return {
        ...updated,
        medicines_json: safeJsonArray(updated.medicines_json),
        tags: safeJsonArray<string>(updated.tags),
        created_at: safeIsoString(updated.created_at),
      };
    } catch (err) {
      console.warn("DB update failed:", err);
    }
  }

  const updated = memoryDb.updatePrescription(id, data);
  if (updated) {
    revalidatePath(`/prescriptions/${id}`);
    revalidatePath(`/patients/${updated.patient_id}`);
    revalidatePath("/patients");
    revalidatePath("/dashboard");
    revalidatePath("/");
  }
  return updated;
}

export async function toggleImportantAction(
  id: string,
  important?: boolean
): Promise<Prescription | null> {
  if (important !== undefined) {
    return updatePrescriptionAction(id, { important });
  }
  const current = await getPrescriptionByIdAction(id);
  const nextVal = !current?.important;
  return updatePrescriptionAction(id, { important: nextVal });
}

export async function deletePrescriptionAction(id: string): Promise<boolean> {
  const db = getDb();

  if (db) {
    try {
      const [deleted] = await db
        .delete(prescriptionsTable)
        .where(eq(prescriptionsTable.id, id))
        .returning();

      if (deleted) {
        revalidatePath(`/patients/${deleted.patient_id}`);
        revalidatePath("/patients");
        revalidatePath("/dashboard");
        revalidatePath("/");
        return true;
      }
    } catch (err) {
      console.warn("DB delete failed:", err);
    }
  }

  const ok = memoryDb.deletePrescription(id);
  revalidatePath("/patients");
  revalidatePath("/dashboard");
  revalidatePath("/");
  return ok;
}

export async function searchPrescriptionsAction(query: string): Promise<PrescriptionWithPatient[]> {
  const q = query.trim().toLowerCase();
  const all = await getPrescriptionsAction();
  if (!q) return all;

  return all.filter((p) => {
    const patientMatch =
      p.patient?.name.toLowerCase().includes(q) ||
      p.patient?.phone.includes(q);

    const summaryMatch =
      p.ai_summary.toLowerCase().includes(q) ||
      p.corrected_text.toLowerCase().includes(q);

    const medicineMatch = p.medicines_json?.some(
      (m: MedicineItem) =>
        m.name.toLowerCase().includes(q) ||
        (m.instructions && m.instructions.toLowerCase().includes(q))
    );

    const tagMatch = p.tags?.some((t: string) => t.toLowerCase().includes(q));

    return patientMatch || summaryMatch || medicineMatch || tagMatch;
  });
}
