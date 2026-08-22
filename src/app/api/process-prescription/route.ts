import { NextRequest, NextResponse } from "next/server";
import { analyzePrescriptionWithGemini } from "@/lib/ocr/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rawOcrText, apiKey, imageBase64 } = body;

    if (!rawOcrText || typeof rawOcrText !== "string") {
      return NextResponse.json(
        { error: "Raw OCR text is required for AI processing." },
        { status: 400 }
      );
    }

    const aiResult = await analyzePrescriptionWithGemini(
      rawOcrText,
      apiKey,
      imageBase64
    );

    return NextResponse.json({
      success: true,
      data: aiResult,
    });
  } catch (error) {
    console.error("API error processing prescription with Gemini:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred during AI processing.",
      },
      { status: 500 }
    );
  }
}
