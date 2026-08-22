import { drizzle } from "drizzle-orm/neon-http";
import { neon, neonConfig } from "@neondatabase/serverless";
import * as schema from "./schema";
import { Patient, CreatePatientInput } from "@/types/patient";
import { Prescription, MedicineItem } from "@/types/prescription";

// Disable connection caching for serverless if required
neonConfig.fetchConnectionCache = true;

const connectionString = process.env.DATABASE_URL;

// Initial sample data for fallback mode or initial seed
let memoryPatients: Patient[] = [
  {
    id: "pat-101",
    name: "Aarav Sharma",
    age: 34,
    gender: "Male",
    phone: "+91 98765 43210",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "pat-102",
    name: "Priya Patel",
    age: 28,
    gender: "Female",
    phone: "+91 98234 56789",
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "pat-103",
    name: "Kabir Verma",
    age: 6,
    gender: "Male",
    phone: "+91 97112 34567",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "pat-104",
    name: "Sunita Reddy",
    age: 52,
    gender: "Female",
    phone: "+91 94455 67890",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

let memoryPrescriptions: Prescription[] = [
  {
    id: "presc-201",
    patient_id: "pat-101",
    image_url: "/samples/prescription-sample-1.jpg",
    raw_ocr: "Dr. R. K. Mehta, MD\nPatient: Aarav Sharma (34M)\nRx:\n1. Tab. Augmentin 625mg - 1-0-1 x 5 days (After food)\n2. Tab. Dolo 650mg - 1-1-1 SOS for fever\n3. Tab. Pan 40mg - 1-0-0 before breakfast x 5 days\n4. Syp. Ascoril-D 10ml - TID x 3 days\nAdvice: Warm saline gargles, plenty of fluids.",
    corrected_text: "Diagnosis: Acute Upper Respiratory Tract Infection (URTI) with fever and productive cough.\n\nPrescribed Medications:\n1. Tab. Augmentin (Amoxicillin + Clavulanate) 625mg — 1 tablet twice daily after meals for 5 days.\n2. Tab. Dolo (Paracetamol) 650mg — 1 tablet thrice daily SOS (as needed for fever/bodyache).\n3. Tab. Pan (Pantoprazole) 40mg — 1 tablet once daily before breakfast on empty stomach for 5 days.\n4. Syrup Ascoril-D — 10 ml thrice daily for 3 days.\n\nGeneral Advice:\n• Warm saline gargles thrice daily\n• Stay hydrated with warm fluids and steam inhalation",
    ai_summary: "34-year-old male diagnosed with acute upper respiratory infection presenting with fever and cough. Prescribed oral antibiotic Augmentin 625mg, antipyretic Dolo 650mg, antacid Pan 40mg, and cough syrup Ascoril-D.",
    medicines_json: [
      { name: "Augmentin", dosage: "625mg", frequency: "1-0-1 (Twice daily)", instructions: "After food for 5 days" },
      { name: "Dolo", dosage: "650mg", frequency: "1-1-1 SOS (As needed)", instructions: "For fever / bodyache" },
      { name: "Pan", dosage: "40mg", frequency: "1-0-0 (Once daily morning)", instructions: "Empty stomach before breakfast" },
      { name: "Ascoril-D Syrup", dosage: "10ml", frequency: "Thrice daily", instructions: "After food for 3 days" },
    ],
    doctor_notes: "Advised follow-up in 5 days if fever persists above 101°F. Avoid cold beverages.",
    tags: ["Fever", "Antibiotic", "URTI", "Cough"],
    important: true,
    ocr_confidence: 94.5,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "pat-103-presc",
    patient_id: "pat-103",
    image_url: "/samples/prescription-sample-2.jpg",
    raw_ocr: "Care Pediatric Clinic\nDr. Ananya Sen, DNB (Ped)\nPt: Kabir Verma (6y/M)\nRx:\n1. Syp. Meftal-P 100mg/5ml - 5ml SOS fever\n2. Syp. Moxikind-CV Forte - 5ml BID x 5 days\n3. Syp. Levocet M - 2.5ml HS x 5 days\nAdvice: Sponge if temp > 100 F.",
    corrected_text: "Pediatric Consultation:\nPatient: Kabir Verma (6Y / Male)\nDiagnosis: Acute Pharyngotonsillitis with high-grade pyrexia.\n\nMedications:\n1. Syp. Meftal-P (Mefenamic Acid) 100mg/5ml — 5 ml SOS when temperature > 100°F.\n2. Syp. Moxikind-CV Forte (Amoxicillin & Potassium Clavulanate) — 5 ml twice daily for 5 days after food.\n3. Syp. Levocet-M (Levocetirizine + Montelukast) — 2.5 ml once daily at night (HS) for 5 days.",
    ai_summary: "6-year-old child with acute pharyngotonsillitis and fever. Prescribed pediatric antibiotic syrup Moxikind-CV Forte, antipyretic Meftal-P, and anti-allergic Levocet-M syrup.",
    medicines_json: [
      { name: "Moxikind-CV Forte Syrup", dosage: "5ml", frequency: "Twice daily (BID)", instructions: "After meals for 5 days" },
      { name: "Meftal-P Syrup", dosage: "5ml (100mg/5ml)", frequency: "SOS (As needed)", instructions: "If temp > 100°F" },
      { name: "Levocet-M Syrup", dosage: "2.5ml", frequency: "Once daily at night (HS)", instructions: "For 5 days" },
    ],
    doctor_notes: "Tepid sponging if fever spikes. Check child's hydration and urine output regularly.",
    tags: ["Pediatric", "Fever", "Tonsillitis", "Antibiotic"],
    important: true,
    ocr_confidence: 91.2,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "pat-102-presc",
    patient_id: "pat-102",
    image_url: "/samples/prescription-sample-3.jpg",
    raw_ocr: "ENT Care Clinic\nDr. Vikram Joshi, MS (ENT)\nPt: Priya Patel (28F)\nRx:\n1. Tab. Cefuroxime 500mg - 1-0-1 x 5d\n2. Tab. Ebast-M - 1 tab HS x 10d\n3. Otrivin 0.1% Nasal Drops - 2 drops TDS x 4d only\n4. Tab. Chymoral Forte - 1-0-1 before food x 5d",
    corrected_text: "ENT Assessment:\nDiagnosis: Acute Maxillary Sinusitis with Eustachian Tube Dysfunction.\n\nPrescription:\n1. Tab. Cefuroxime Axetil 500mg — 1 tablet twice daily after meals for 5 days.\n2. Tab. Ebast-M (Ebastine + Montelukast) — 1 tablet at bedtime for 10 days.\n3. Otrivin (Xylometazoline 0.1%) Nasal Drops — 2 drops in each nostril thrice daily for max 4 days.\n4. Tab. Chymoral Forte — 1 tablet twice daily 30 minutes before meals for 5 days.",
    ai_summary: "28-year-old female presenting with acute maxillary sinusitis and nasal congestion. Prescribed Cefuroxime 500mg, Ebast-M, Otrivin nasal decongestant, and Chymoral Forte anti-inflammatory enzyme.",
    medicines_json: [
      { name: "Cefuroxime Axetil", dosage: "500mg", frequency: "1-0-1 (Twice daily)", instructions: "After food for 5 days" },
      { name: "Ebast-M", dosage: "1 tablet", frequency: "Once daily at night (HS)", instructions: "For 10 days" },
      { name: "Otrivin 0.1% Nasal Drops", dosage: "2 drops each nostril", frequency: "Thrice daily (TDS)", instructions: "Maximum 4 days strictly" },
      { name: "Chymoral Forte", dosage: "1 tablet", frequency: "1-0-1 (Twice daily)", instructions: "Before food for 5 days" },
    ],
    doctor_notes: "Advised steam inhalation twice daily. Do not overuse Otrivin beyond 4 days to prevent rhinitis medicamentosa.",
    tags: ["ENT", "Sinusitis", "Antibiotic", "Nasal Congestion"],
    important: false,
    ocr_confidence: 96.0,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Helper to check if PostgreSQL connection is available
export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString && (connectionString.startsWith("postgres://") || connectionString.startsWith("postgresql://"))) {
    try {
      const sql = neon(connectionString);
      return drizzle(sql, { schema });
    } catch (e) {
      console.warn("PostgreSQL connection error, operating in resilient memory mode:", e);
      return null;
    }
  }
  return null;
}

// Memory database accessors for complete offline & zero-config resilience
export const memoryDb = {
  // Patients
  getPatients: () => [...memoryPatients].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  
  getPatientById: (id: string) => memoryPatients.find((p) => p.id === id) || null,
  
  createPatient: (input: CreatePatientInput): Patient => {
    const newPatient: Patient = {
      id: "pat-" + Math.random().toString(36).substring(2, 9),
      name: input.name,
      age: Number(input.age),
      gender: input.gender,
      phone: input.phone,
      created_at: new Date().toISOString(),
    };
    memoryPatients.unshift(newPatient);
    return newPatient;
  },
  
  updatePatient: (id: string, input: Partial<CreatePatientInput>): Patient | null => {
    const index = memoryPatients.findIndex((p) => p.id === id);
    if (index === -1) return null;
    memoryPatients[index] = {
      ...memoryPatients[index],
      ...input,
      age: input.age !== undefined ? Number(input.age) : memoryPatients[index].age,
    };
    return memoryPatients[index];
  },
  
  deletePatient: (id: string): boolean => {
    const initialLen = memoryPatients.length;
    memoryPatients = memoryPatients.filter((p) => p.id !== id);
    memoryPrescriptions = memoryPrescriptions.filter((pr) => pr.patient_id !== id);
    return memoryPatients.length < initialLen;
  },

  // Prescriptions
  getPrescriptions: () => [...memoryPrescriptions].sort((a, b) => {
    if (a.important && !b.important) return -1;
    if (!a.important && b.important) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  }),
  
  getPrescriptionsByPatientId: (patientId: string) => {
    return memoryPrescriptions
      .filter((p) => p.patient_id === patientId)
      .sort((a, b) => {
        if (a.important && !b.important) return -1;
        if (!a.important && b.important) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  },
  
  getPrescriptionById: (id: string): Prescription | null => {
    return memoryPrescriptions.find((p) => p.id === id) || null;
  },
  
  createPrescription: (data: Omit<Prescription, "id" | "created_at">): Prescription => {
    const newPrescription: Prescription = {
      ...data,
      id: "presc-" + Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
    };
    memoryPrescriptions.unshift(newPrescription);
    return newPrescription;
  },
  
  updatePrescription: (id: string, updates: Partial<Prescription>): Prescription | null => {
    const index = memoryPrescriptions.findIndex((p) => p.id === id);
    if (index === -1) return null;
    memoryPrescriptions[index] = {
      ...memoryPrescriptions[index],
      ...updates,
    };
    return memoryPrescriptions[index];
  },
  
  toggleImportant: (id: string): boolean => {
    const item = memoryPrescriptions.find((p) => p.id === id);
    if (!item) return false;
    item.important = !item.important;
    return item.important;
  },
  
  deletePrescription: (id: string): boolean => {
    const len = memoryPrescriptions.length;
    memoryPrescriptions = memoryPrescriptions.filter((p) => p.id !== id);
    return memoryPrescriptions.length < len;
  },
};
