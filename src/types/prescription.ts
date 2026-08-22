export interface MedicineItem {
  name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
  isUncertain?: boolean;
}

export interface Prescription {
  id: string;
  patient_id: string;
  image_url: string;
  raw_ocr: string;
  corrected_text: string;
  ai_summary: string;
  medicines_json: MedicineItem[];
  doctor_notes?: string | null;
  tags?: string[];
  important: boolean;
  ocr_confidence?: number | null;
  created_at: string;
}

export interface PrescriptionWithPatient extends Prescription {
  patient?: {
    id: string;
    name: string;
    age: number;
    gender: string;
    phone: string;
  };
}

export interface GeminiExtractionResult {
  corrected_text: string;
  summary: string;
  medicines: MedicineItem[];
  important_findings: string[];
  tags: string[];
}

export interface ImageQualityReport {
  isBlurry: boolean;
  blurScore: number;
  isLowLight: boolean;
  brightnessScore: number;
  isCroppedOrTilted: boolean;
  warnings: string[];
  status: "excellent" | "acceptable" | "poor";
}

export interface OcrWordConfidence {
  text: string;
  confidence: number;
  bbox?: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
}

export interface OcrProcessResult {
  raw_text: string;
  confidence: number;
  confidenceRating: "Excellent" | "Good" | "Needs Review";
  words: OcrWordConfidence[];
}
