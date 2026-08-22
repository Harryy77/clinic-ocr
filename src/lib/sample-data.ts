/**
 * Pre-configured sample handwritten and clinic prescriptions for instant 1-click OCR & AI testing.
 */

export interface SamplePrescription {
  id: string;
  title: string;
  doctorName: string;
  specialty: string;
  patientName: string;
  patientDetails: string;
  tags: string[];
  imageSvg: string;
  sampleRawOcr: string;
}

export const SAMPLE_PRESCRIPTIONS: SamplePrescription[] = [
  {
    id: "sample-1",
    title: "General Medicine - URTI & Acute Fever",
    doctorName: "Dr. R. K. Mehta, MD (General Medicine)",
    specialty: "City Health Clinic",
    patientName: "Aarav Sharma",
    patientDetails: "34 Yrs / Male",
    tags: ["Fever", "Antibiotic", "URTI", "Cough"],
    sampleRawOcr: `CITY HEALTH CLINIC
Dr. R. K. Mehta, MD (Med)
Reg No: 54921/MCI

Patient: Aarav Sharma (34M)   Date: 2026-08-20
Diagnosis: Acute Upper Resp Infection / Pyrexia

Rx:
1. Tab. Augmentin 625mg  -  1-0-1  x 5 days (After food)
2. Tab. Dolo 650mg       -  1-1-1  SOS for fever
3. Tab. Pan 40mg         -  1-0-0  before breakfast x 5 days
4. Syp. Ascoril-D 10ml   -  TID x 3 days

Advice:
- Warm saline gargles thrice daily
- Plenty of warm fluids & steam inhalation
- Review after 5 days if fever persists.`,
    imageSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900" viewBox="0 0 700 900" style="background:%23fff9f0;font-family:sans-serif;">
      <!-- Clinic Header -->
      <rect width="700" height="900" fill="%23fffcf5" />
      <rect x="25" y="25" width="650" height="850" fill="none" stroke="%23cbd5e1" stroke-width="2" rx="8"/>
      <rect x="25" y="25" width="650" height="120" fill="%230284c7" fill-opacity="0.08" rx="8"/>
      
      <text x="50" y="65" font-family="'Segoe UI', Roboto, sans-serif" font-size="24" font-weight="bold" fill="%230369a1">CITY HEALTH CLINIC</text>
      <text x="50" y="90" font-size="14" fill="%23334155" font-weight="600">Dr. R. K. Mehta, MD (Gen Med)</text>
      <text x="50" y="110" font-size="12" fill="%2364748b">Reg No: 54921/MCI | Ph: +91 98765-00000</text>
      <text x="500" y="90" font-size="12" fill="%2364748b">Date: 20-Aug-2026</text>
      
      <line x1="45" y1="145" x2="655" y2="145" stroke="%230284c7" stroke-width="2"/>
      
      <!-- Patient Demographic -->
      <text x="50" y="180" font-size="14" font-weight="bold" fill="%231e293b">Patient: Aarav Sharma</text>
      <text x="320" y="180" font-size="14" fill="%23475569">Age/Gender: 34Y / M</text>
      <text x="500" y="180" font-size="14" fill="%23475569">BP: 120/80 mmHg</text>
      
      <text x="50" y="215" font-size="13" font-style="italic" fill="%2364748b">Diagnosis: Acute Upper Resp Infection / Pyrexia (Temp 101.4°F)</text>
      <line x1="45" y1="230" x2="655" y2="230" stroke="%23e2e8f0" stroke-width="1"/>
      
      <!-- Rx Symbol & Handwritten Content -->
      <text x="50" y="280" font-family="serif" font-size="34" font-weight="bold" fill="%230284c7">℞</text>
      
      <g font-family="'Caveat', 'Comic Sans MS', cursive, sans-serif" font-size="20" fill="%230f172a">
        <text x="110" y="320">1. Tab. Augmentin 625mg  —  1 - 0 - 1  x 5 days (After food)</text>
        <text x="110" y="380">2. Tab. Dolo 650mg       —  1 - 1 - 1  SOS (For fever)</text>
        <text x="110" y="440">3. Tab. Pan 40mg         —  1 - 0 - 0  (Before breakfast) x 5 days</text>
        <text x="110" y="500">4. Syp. Ascoril-D 10ml   —  10 ml  TID x 3 days</text>
      </g>
      
      <line x1="50" y1="560" x2="650" y2="560" stroke="%23e2e8f0" stroke-width="1" stroke-dasharray="4"/>
      
      <!-- General Advice -->
      <text x="50" y="600" font-size="14" font-weight="bold" fill="%23334155">Advice / Follow-up:</text>
      <g font-family="'Caveat', cursive, sans-serif" font-size="18" fill="%23334155">
        <text x="70" y="635">• Warm saline gargles thrice daily & steam inhalation</text>
        <text x="70" y="670">• Drink plenty of warm fluids</text>
        <text x="70" y="705">• Follow-up in 5 days if symptoms persist</text>
      </g>
      
      <!-- Doctor Signature -->
      <path d="M 460,800 Q 500,760 550,780 T 620,770" stroke="%230284c7" stroke-width="2" fill="none"/>
      <text x="500" y="830" font-size="12" font-weight="bold" fill="%23475569">Dr. R. K. Mehta</text>
    </svg>`,
  },
  {
    id: "sample-2",
    title: "Pediatrics - Pharyngotonsillitis",
    doctorName: "Dr. Ananya Sen, DNB (Pediatrics)",
    specialty: "Care Pediatric Center",
    patientName: "Kabir Verma",
    patientDetails: "6 Yrs / Male",
    tags: ["Pediatric", "Fever", "Tonsillitis", "Antibiotic"],
    sampleRawOcr: `CARE PEDIATRIC CENTER
Dr. Ananya Sen, DNB (Pediatrics)
Reg No: 78201/WB

Patient: Kabir Verma (6y/M)   Date: 2026-08-19
Weight: 20 kg | Temp: 102.2°F
Diagnosis: Acute Pharyngotonsillitis

Rx:
1. Syp. Moxikind-CV Forte - 5ml BID x 5 days (After food)
2. Syp. Meftal-P (100mg/5ml) - 5ml SOS if Temp > 100 F
3. Syp. Levocet-M - 2.5ml HS x 5 days

Advice:
- Tepid sponging for high fever
- Encourage oral hydration
- Review after 3 days.`,
    imageSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900" viewBox="0 0 700 900" style="background:%23f0fdf4;font-family:sans-serif;">
      <rect width="700" height="900" fill="%23fcfdfa" />
      <rect x="25" y="25" width="650" height="850" fill="none" stroke="%23bbf7d0" stroke-width="2" rx="8"/>
      <rect x="25" y="25" width="650" height="120" fill="%2316a34a" fill-opacity="0.08" rx="8"/>
      
      <text x="50" y="65" font-family="'Segoe UI', sans-serif" font-size="24" font-weight="bold" fill="%2315803d">CARE PEDIATRIC CENTER</text>
      <text x="50" y="90" font-size="14" fill="%23334155" font-weight="600">Dr. Ananya Sen, DNB (Pediatrics)</text>
      <text x="50" y="110" font-size="12" fill="%2364748b">Reg No: 78201/WB | Child Health Specialist</text>
      <text x="500" y="90" font-size="12" fill="%2364748b">Date: 19-Aug-2026</text>
      
      <line x1="45" y1="145" x2="655" y2="145" stroke="%2316a34a" stroke-width="2"/>
      
      <text x="50" y="180" font-size="14" font-weight="bold" fill="%231e293b">Patient: Kabir Verma</text>
      <text x="300" y="180" font-size="14" fill="%23475569">Age/Gender: 6Y / M</text>
      <text x="480" y="180" font-size="14" fill="%23475569">Weight: 20 kg | Temp: 102.2°F</text>
      
      <text x="50" y="215" font-size="13" font-style="italic" fill="%2364748b">Diagnosis: Acute Pharyngotonsillitis with Pyrexia</text>
      <line x1="45" y1="230" x2="655" y2="230" stroke="%23e2e8f0" stroke-width="1"/>
      
      <text x="50" y="280" font-family="serif" font-size="34" font-weight="bold" fill="%2315803d">℞</text>
      
      <g font-family="'Caveat', cursive, sans-serif" font-size="20" fill="%230f172a">
        <text x="110" y="320">1. Syp. Moxikind-CV Forte  —  5 ml  BID  x 5 days (After food)</text>
        <text x="110" y="380">2. Syp. Meftal-P (100mg/5ml) — 5 ml SOS (If Temp > 100°F)</text>
        <text x="110" y="440">3. Syp. Levocet-M           — 2.5 ml  HS (Night) x 5 days</text>
      </g>
      
      <line x1="50" y1="520" x2="650" y2="520" stroke="%23e2e8f0" stroke-width="1" stroke-dasharray="4"/>
      
      <text x="50" y="560" font-size="14" font-weight="bold" fill="%23334155">Doctor Advice:</text>
      <g font-family="'Caveat', cursive, sans-serif" font-size="18" fill="%23334155">
        <text x="70" y="595">• Tepid sponging if body temp spikes above 101°F</text>
        <text x="70" y="630">• Maintain adequate fluids and soft diet</text>
        <text x="70" y="665">• Follow-up in 3 days for throat re-examination</text>
      </g>
      
      <path d="M 470,780 Q 520,740 560,770 T 630,760" stroke="%2315803d" stroke-width="2" fill="none"/>
      <text x="500" y="820" font-size="12" font-weight="bold" fill="%23475569">Dr. Ananya Sen</text>
    </svg>`,
  },
  {
    id: "sample-3",
    title: "ENT Specialist - Acute Sinusitis",
    doctorName: "Dr. Vikram Joshi, MS (ENT)",
    specialty: "Apex ENT & Hearing Clinic",
    patientName: "Priya Patel",
    patientDetails: "28 Yrs / Female",
    tags: ["ENT", "Sinusitis", "Antibiotic", "Nasal Congestion"],
    sampleRawOcr: `APEX ENT CLINIC
Dr. Vikram Joshi, MS (ENT)
Reg No: 61840/KMC

Patient: Priya Patel (28F)   Date: 2026-08-15
Diagnosis: Acute Maxillary Sinusitis

Rx:
1. Tab. Cefuroxime 500mg - 1-0-1 x 5 days
2. Tab. Ebast-M - 1 tab HS x 10 days
3. Otrivin 0.1% Nasal Drops - 2 drops TDS x 4 days only
4. Tab. Chymoral Forte - 1-0-1 before food x 5 days

Advice:
- Steam inhalation twice daily
- Avoid chilled drinks and dust exposure.`,
    imageSvg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900" viewBox="0 0 700 900" style="background:%23faf5ff;font-family:sans-serif;">
      <rect width="700" height="900" fill="%23fdfcfc" />
      <rect x="25" y="25" width="650" height="850" fill="none" stroke="%23e9d5ff" stroke-width="2" rx="8"/>
      <rect x="25" y="25" width="650" height="120" fill="%239333ea" fill-opacity="0.08" rx="8"/>
      
      <text x="50" y="65" font-family="'Segoe UI', sans-serif" font-size="24" font-weight="bold" fill="%237e22ce">APEX ENT &amp; HEAD-NECK CLINIC</text>
      <text x="50" y="90" font-size="14" fill="%23334155" font-weight="600">Dr. Vikram Joshi, MS (ENT)</text>
      <text x="50" y="110" font-size="12" fill="%2364748b">Reg No: 61840/KMC | Ear, Nose &amp; Throat Surgeon</text>
      <text x="500" y="90" font-size="12" fill="%2364748b">Date: 15-Aug-2026</text>
      
      <line x1="45" y1="145" x2="655" y2="145" stroke="%239333ea" stroke-width="2"/>
      
      <text x="50" y="180" font-size="14" font-weight="bold" fill="%231e293b">Patient: Priya Patel</text>
      <text x="320" y="180" font-size="14" fill="%23475569">Age/Gender: 28Y / F</text>
      
      <text x="50" y="215" font-size="13" font-style="italic" fill="%2364748b">Diagnosis: Acute Maxillary Sinusitis with Nasal Obstruction</text>
      <line x1="45" y1="230" x2="655" y2="230" stroke="%23e2e8f0" stroke-width="1"/>
      
      <text x="50" y="280" font-family="serif" font-size="34" font-weight="bold" fill="%237e22ce">℞</text>
      
      <g font-family="'Caveat', cursive, sans-serif" font-size="20" fill="%230f172a">
        <text x="110" y="320">1. Tab. Cefuroxime 500mg    — 1 - 0 - 1  x 5 days (After food)</text>
        <text x="110" y="380">2. Tab. Ebast-M             — 1 tab  HS (Bedtime) x 10 days</text>
        <text x="110" y="440">3. Otrivin 0.1% Nasal Drops — 2 drops  TDS x 4 days strictly</text>
        <text x="110" y="500">4. Tab. Chymoral Forte      — 1 - 0 - 1  (Before meals) x 5 days</text>
      </g>
      
      <line x1="50" y1="560" x2="650" y2="560" stroke="%23e2e8f0" stroke-width="1" stroke-dasharray="4"/>
      
      <text x="50" y="600" font-size="14" font-weight="bold" fill="%23334155">Doctor Advice:</text>
      <g font-family="'Caveat', cursive, sans-serif" font-size="18" fill="%23334155">
        <text x="70" y="635">• Facial steam inhalation twice daily</text>
        <text x="70" y="670">• Do not use Otrivin for more than 4 days</text>
        <text x="70" y="705">• Avoid exposure to air conditioners and chilled water</text>
      </g>
      
      <path d="M 480,790 Q 530,750 570,780 T 640,770" stroke="%237e22ce" stroke-width="2" fill="none"/>
      <text x="510" y="830" font-size="12" font-weight="bold" fill="%23475569">Dr. Vikram Joshi</text>
    </svg>`,
  },
];
