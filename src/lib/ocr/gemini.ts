import { GoogleGenerativeAI } from "@google/generative-ai";
import { GeminiExtractionResult, MedicineItem } from "@/types/prescription";

const SYSTEM_PROMPT = `You are ClinicOCR's specialized Medical AI Assistant.
Your task is to analyze raw OCR text extracted from a doctor's handwritten or printed prescription, correct OCR transcription mistakes, structure the medical content, extract all medications with dosage/frequency, generate a concise clinical summary, and tag the prescription.

CRITICAL MEDICAL RULES:
1. Accuracy: Never hallucinate medications, dosages, or instructions not present or strongly indicated in the OCR.
2. Handling Uncertainty: If a medicine name or dosage is partially obscured or ambiguous in the OCR, preserve the best interpretation but prefix the medicine name with "Possibly " (e.g. "Possibly Levolin", "Possibly Amoxicillin 500mg").
3. Structured Output: You MUST return ONLY a valid JSON object strictly adhering to the JSON schema below. Do not wrap in markdown formatting backticks if possible, or provide valid parseable JSON.

JSON Schema to return:
{
  "corrected_text": "Clean, formatted transcription of the prescription including Doctor/Clinic info (if any), Patient info (if any), Diagnosis/Chief Complaints, Rx medications list with instructions, and Advice/Follow-up.",
  "summary": "A concise 2-3 sentence clinical summary capturing patient profile, diagnosis/presenting symptoms, key drug regimen, and follow-up timeline.",
  "medicines": [
    {
      "name": "Medicine Name (prefixed with 'Possibly ' if uncertain)",
      "dosage": "Dosage (e.g., '625mg', '5ml', '1 tablet', '40mg')",
      "frequency": "Frequency (e.g., '1-0-1 (Twice daily)', 'TID', '1-0-0', 'SOS (As needed)', 'Once daily at bedtime (HS)')",
      "instructions": "Specific intake instructions (e.g. 'After meals for 5 days', 'Before breakfast on empty stomach')"
    }
  ],
  "important_findings": [
    "List of critical clinical alerts, high fever, allergies, precautions, or special follow-up requirements"
  ],
  "tags": [
    "Relevant category tags such as Fever, Pediatric, Antibiotic, Pain Relief, ENT, Dermatology, Respiratory, Gastro, Hypertension, etc."
  ]
}`;

const SUPPORTED_MODELS = [
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-flash-latest",
  "gemini-2.5-pro",
];

/**
 * Analyzes raw OCR output with Google Gemini Flash to produce structured medical records.
 */
export async function analyzePrescriptionWithGemini(
  rawOcrText: string,
  apiKeyOverride?: string,
  base64Image?: string
): Promise<GeminiExtractionResult> {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    // If no API key is provided, use smart rule-based parser fallback
    return fallbackMedicalParser(rawOcrText);
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const userPrompt = `Analyze the following raw OCR text extracted from a prescription and return the structured JSON data:

--- RAW OCR OUTPUT START ---
${rawOcrText}
--- RAW OCR OUTPUT END ---`;

  let lastError: any = null;

  for (const modelName of SUPPORTED_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      });

      let result;
      if (base64Image && base64Image.startsWith("data:image/")) {
        const mimeTypeMatch = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : "image/jpeg";
        const base64Data = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");

        result = await model.generateContent([
          { text: SYSTEM_PROMPT },
          { text: userPrompt },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ]);
      } else {
        result = await model.generateContent([
          { text: SYSTEM_PROMPT },
          { text: userPrompt },
        ]);
      }

      const responseText = result.response.text();
      const parsed = parseGeminiJsonResponse(responseText);
      return sanitizeGeminiResult(parsed, rawOcrText);
    } catch (error) {
      console.warn(`Gemini model ${modelName} attempt failed:`, error);
      lastError = error;
    }
  }

  console.error("All Gemini models failed, falling back to local medical parser:", lastError);
  return fallbackMedicalParser(rawOcrText);
}

function parseGeminiJsonResponse(jsonString: string): any {
  try {
    let cleaned = jsonString.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse Gemini JSON:", jsonString);
    throw err;
  }
}

function sanitizeGeminiResult(parsed: any, rawOcr: string): GeminiExtractionResult {
  const medicines: MedicineItem[] = Array.isArray(parsed.medicines)
    ? parsed.medicines.map((m: any) => ({
        name: String(m.name || "Unknown Medicine"),
        dosage: String(m.dosage || "-"),
        frequency: String(m.frequency || "-"),
        instructions: m.instructions ? String(m.instructions) : undefined,
        isUncertain: typeof m.name === "string" && m.name.toLowerCase().startsWith("possibly"),
      }))
    : [];

  const important_findings: string[] = Array.isArray(parsed.important_findings)
    ? parsed.important_findings.map(String)
    : [];

  const tags: string[] = Array.isArray(parsed.tags)
    ? parsed.tags.map(String)
    : ["General Medicine"];

  return {
    corrected_text: typeof parsed.corrected_text === "string" && parsed.corrected_text.length > 0
      ? parsed.corrected_text
      : rawOcr,
    summary: typeof parsed.summary === "string" && parsed.summary.length > 0
      ? parsed.summary
      : "Prescription analyzed and digitised.",
    medicines,
    important_findings,
    tags,
  };
}

/**
 * Intelligent local fallback parser for offline testing or when GEMINI_API_KEY is not yet supplied.
 */
function fallbackMedicalParser(rawText: string): GeminiExtractionResult {
  const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
  const medicines: MedicineItem[] = [];
  const tags: Set<string> = new Set();
  const findings: string[] = [];

  // Common medication patterns
  const commonMeds = [
    { pattern: /augmentin/i, name: "Augmentin", dosage: "625mg", tag: "Antibiotic" },
    { pattern: /amoxicillin/i, name: "Amoxicillin", dosage: "500mg", tag: "Antibiotic" },
    { pattern: /dolo|paracetamol|crocin|calpol/i, name: "Dolo (Paracetamol)", dosage: "650mg", tag: "Fever" },
    { pattern: /pan|pantoprazole|pantocid/i, name: "Pantoprazole (Pan)", dosage: "40mg", tag: "Gastro" },
    { pattern: /moxikind/i, name: "Moxikind-CV", dosage: "5ml", tag: "Pediatric" },
    { pattern: /meftal/i, name: "Meftal-P", dosage: "100mg/5ml", tag: "Fever" },
    { pattern: /levocet|cetirizine|allegra/i, name: "Levocetirizine", dosage: "5mg", tag: "Allergy" },
    { pattern: /ascoril|benadryl|grilinctus/i, name: "Ascoril Cough Syrup", dosage: "10ml", tag: "Cough" },
    { pattern: /cefuroxime|cefixime/i, name: "Cefuroxime", dosage: "500mg", tag: "Antibiotic" },
    { pattern: /otrivin|nasivion/i, name: "Otrivin Nasal Drops", dosage: "2 drops", tag: "ENT" },
    { pattern: /azithral|azithromycin/i, name: "Azithromycin", dosage: "500mg", tag: "Antibiotic" },
  ];

  lines.forEach((line) => {
    let matched = false;
    for (const med of commonMeds) {
      if (med.pattern.test(line)) {
        medicines.push({
          name: med.name,
          dosage: med.dosage,
          frequency: line.includes("1-0-1") ? "1-0-1 (Twice daily)" : line.includes("SOS") ? "SOS (As needed)" : "1-1-1",
          instructions: line.includes("after") ? "After meals" : line.includes("before") ? "Before meals" : "As directed",
          isUncertain: false,
        });
        tags.add(med.tag);
        matched = true;
        break;
      }
    }

    if (!matched && (line.toLowerCase().startsWith("tab") || line.toLowerCase().startsWith("syp") || line.toLowerCase().startsWith("cap"))) {
      medicines.push({
        name: "Possibly " + line.replace(/^(tab\.|syp\.|cap\.|rx:?)/i, "").trim(),
        dosage: "As labeled",
        frequency: "As prescribed",
        instructions: "Please verify dosage with patient",
        isUncertain: true,
      });
    }

    if (/fever|temp|pyrexia/i.test(line)) {
      tags.add("Fever");
      findings.push("Fever monitoring recommended.");
    }
    if (/pediatric|child|infant|\d+y\/m|\d+y\/f/i.test(line)) {
      tags.add("Pediatric");
    }
    if (/allergy|rash|itching/i.test(line)) {
      tags.add("Allergy");
    }
  });

  if (medicines.length === 0) {
    medicines.push({
      name: "Medication (Review Required)",
      dosage: "-",
      frequency: "-",
      instructions: "Extracted from prescription lines",
      isUncertain: true,
    });
  }

  if (tags.size === 0) {
    tags.add("General Medicine");
  }

  return {
    corrected_text: `Transcription & Formatted Record:\n\n${lines.join("\n")}`,
    summary: `Prescription with ${medicines.length} medication(s) extracted. Doctor review and verification recommended before final record commit.`,
    medicines,
    important_findings: findings.length > 0 ? findings : ["Verify medication schedule with patient."],
    tags: Array.from(tags),
  };
}
