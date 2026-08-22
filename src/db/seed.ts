import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { patients as patientsTable, prescriptions as prescriptionsTable } from "./schema";
import { eq } from "drizzle-orm";

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("DATABASE_URL not found.");
    process.exit(1);
  }

  const sql = neon(dbUrl);
  const db = drizzle(sql, { schema });

  console.log("Checking existing Neon DB records...");
  const existingPatients = await db.select().from(patientsTable);
  console.log(`Found ${existingPatients.length} existing patients in Neon DB.`);

  if (existingPatients.length === 0) {
    console.log("Seeding initial clinic sample records into Neon PostgreSQL...");

    // Patient 1
    const [pat1] = await db
      .insert(patientsTable)
      .values({
        name: "Aarav Sharma",
        age: 34,
        gender: "Male",
        phone: "+91 98765 43210",
      })
      .returning();

    // Patient 2
    const [pat2] = await db
      .insert(patientsTable)
      .values({
        name: "Priya Patel",
        age: 28,
        gender: "Female",
        phone: "+91 98234 56789",
      })
      .returning();

    // Patient 3
    const [pat3] = await db
      .insert(patientsTable)
      .values({
        name: "Kabir Verma",
        age: 6,
        gender: "Male",
        phone: "+91 97112 34567",
      })
      .returning();

    // Patient 4
    const [pat4] = await db
      .insert(patientsTable)
      .values({
        name: "Sunita Reddy",
        age: 52,
        gender: "Female",
        phone: "+91 94455 67890",
      })
      .returning();

    // Prescriptions
    await db.insert(prescriptionsTable).values([
      {
        patient_id: pat1.id,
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
      },
      {
        patient_id: pat3.id,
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
      },
      {
        patient_id: pat2.id,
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
      },
    ]);

    console.log("✓ Neon PostgreSQL seeded with sample patients & prescriptions successfully!");
  } else {
    console.log("Database already contains data.");
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
