import { createWorker, PSM } from "tesseract.js";
import { OcrProcessResult, OcrWordConfidence } from "@/types/prescription";

export interface OcrProgressCallback {
  (progress: { status: string; progress: number }): void;
}

/**
 * Runs Tesseract OCR on preprocessed or raw prescription images.
 * Extracts verbatim raw text along with per-word confidence metrics.
 */
export async function recognizePrescription(
  imageSource: string | File | Blob,
  onProgress?: OcrProgressCallback
): Promise<OcrProcessResult> {
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    worker = await createWorker("eng", 1, {
      logger: (m) => {
        if (onProgress && m.status) {
          onProgress({
            status: m.status,
            progress: Math.round((m.progress || 0) * 100),
          });
        }
      },
    });

    // Set parameters optimal for handwritten and printed mixed prescription forms
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.AUTO,
      tessjs_create_hocr: "0",
      tessjs_create_tsv: "0",
    });

    const result = await worker.recognize(imageSource);
    const data = result.data;

    const words: OcrWordConfidence[] = [];

    // Extract word confidence and bounding boxes if available
    if (data.words && Array.isArray(data.words)) {
      for (const w of data.words) {
        const cleaned = w.text.trim();
        if (cleaned.length > 0) {
          words.push({
            text: cleaned,
            confidence: Math.round(w.confidence || 0),
            bbox: w.bbox
              ? {
                  x0: w.bbox.x0,
                  y0: w.bbox.y0,
                  x1: w.bbox.x1,
                  y1: w.bbox.y1,
                }
              : undefined,
          });
        }
      }
    }

    const overallConfidence = Math.round(data.confidence || 0);

    let confidenceRating: "Excellent" | "Good" | "Needs Review" = "Good";
    if (overallConfidence >= 80) {
      confidenceRating = "Excellent";
    } else if (overallConfidence < 60) {
      confidenceRating = "Needs Review";
    }

    return {
      raw_text: data.text.trim(),
      confidence: overallConfidence,
      confidenceRating,
      words,
    };
  } catch (error) {
    console.error("Tesseract OCR recognition error:", error);
    throw new Error(
      error instanceof Error
        ? `OCR Extraction Failed: ${error.message}`
        : "Failed to extract text from prescription image"
    );
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch (e) {
        // Ignore worker terminate cleanup error
      }
    }
  }
}
