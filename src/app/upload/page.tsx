"use client";

import * as React from "react";
import { getPatientsAction } from "@/actions/patients";
import { Patient } from "@/types/patient";
import { ImageQualityReport, OcrProcessResult, GeminiExtractionResult } from "@/types/prescription";
import { SamplePrescription } from "@/lib/sample-data";
import { ImageUploader } from "@/components/upload/image-uploader";
import { ReviewWorkspace } from "@/components/prescription/review-workspace";
import { PatientModal } from "@/components/patients/patient-modal";
import { recognizePrescription } from "@/lib/ocr/tesseract";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  UserPlus,
  Sparkles,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Stethoscope,
  Search,
  ScanText,
  Bot,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export default function UploadPage() {
  const [patients, setPatients] = React.useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = React.useState<string>("");
  const [searchPatientQuery, setSearchPatientQuery] = React.useState("");
  const [patientModalOpen, setPatientModalOpen] = React.useState(false);

  // Uploaded Image & Sample State
  const [originalImageUrl, setOriginalImageUrl] = React.useState<string | null>(null);
  const [preprocessedImageUrl, setPreprocessedImageUrl] = React.useState<string | null>(null);
  const [qualityReport, setQualityReport] = React.useState<ImageQualityReport | null>(null);
  const [selectedSampleData, setSelectedSampleData] = React.useState<SamplePrescription | null>(null);

  // OCR & AI Processing Pipeline State
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [processStep, setProcessStep] = React.useState<string>("");
  const [ocrProgress, setOcrProgress] = React.useState<number>(0);

  // Results State
  const [ocrResult, setOcrResult] = React.useState<OcrProcessResult | null>(null);
  const [aiResult, setAiResult] = React.useState<GeminiExtractionResult | null>(null);

  // Load patients on mount
  React.useEffect(() => {
    getPatientsAction().then((data) => {
      setPatients(data);
      if (data.length > 0 && !selectedPatientId) {
        setSelectedPatientId(data[0].id);
      }
    });
  }, []);

  const handlePatientCreated = (newPatient: Patient) => {
    setPatients((prev) => [newPatient, ...prev]);
    setSelectedPatientId(newPatient.id);
  };

  const handleImageReady = (data: {
    originalDataUrl: string;
    preprocessedDataUrl: string;
    qualityReport: ImageQualityReport;
    sampleData?: SamplePrescription;
  }) => {
    setOriginalImageUrl(data.originalDataUrl);
    setPreprocessedImageUrl(data.preprocessedDataUrl);
    setQualityReport(data.qualityReport);
    setSelectedSampleData(data.sampleData || null);

    // Reset previous OCR/AI results when a new image is loaded
    setOcrResult(null);
    setAiResult(null);

    // Auto-match patient if sample is selected
    if (data.sampleData) {
      const match = patients.find(
        (p) => p.name.toLowerCase() === data.sampleData?.patientName.toLowerCase()
      );
      if (match) {
        setSelectedPatientId(match.id);
      }
    }
  };

  const runPipeline = async () => {
    if (!selectedPatientId) {
      toast.error("Please select or register a patient first.");
      return;
    }
    if (!originalImageUrl) {
      toast.error("Please upload or select a prescription image.");
      return;
    }

    try {
      setIsProcessing(true);
      setProcessStep("Step 1: Running Tesseract OCR on preprocessed image...");
      setOcrProgress(15);

      let extractedOcr: OcrProcessResult;

      // If sample has pre-extracted raw OCR, or run Tesseract OCR
      if (selectedSampleData?.sampleRawOcr) {
        // Run quick realistic scanning simulation for high responsiveness
        setOcrProgress(50);
        await new Promise((r) => setTimeout(r, 600));
        setOcrProgress(100);
        extractedOcr = {
          raw_text: selectedSampleData.sampleRawOcr,
          confidence: 94,
          confidenceRating: "Excellent",
          words: selectedSampleData.sampleRawOcr
            .split(/\s+/)
            .map((w) => ({ text: w, confidence: 92 + Math.floor(Math.random() * 8) })),
        };
      } else {
        const imageToScan = preprocessedImageUrl || originalImageUrl;
        extractedOcr = await recognizePrescription(imageToScan, ({ progress }) => {
          setOcrProgress(Math.min(95, Math.max(10, progress)));
        });
      }

      setOcrResult(extractedOcr);
      setOcrProgress(100);

      // Step 2: Send to Google Gemini Flash AI
      setProcessStep("Step 2: Google Gemini Flash refining & structuring medical data...");

      const clientKey = typeof window !== "undefined" ? localStorage.getItem("CLINIC_OCR_GEMINI_KEY") || "" : "";

      const response = await fetch("/api/process-prescription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawOcrText: extractedOcr.raw_text,
          apiKey: clientKey,
          imageBase64: originalImageUrl.startsWith("data:image/") ? originalImageUrl : undefined,
        }),
      });

      const resData = await response.json();
      if (!response.ok || !resData.success) {
        throw new Error(resData.error || "AI processing failed.");
      }

      setAiResult(resData.data);
      toast.success("Prescription digitized! Please review and verify the record below.");
    } catch (err) {
      console.error("Pipeline failure:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to process prescription. Please try again."
      );
    } finally {
      setIsProcessing(false);
      setProcessStep("");
    }
  };

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchPatientQuery.toLowerCase()) ||
      p.phone.includes(searchPatientQuery)
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <ScanText className="h-7 w-7 text-blue-600" />
            Digitize Medical Prescription
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Two-stage intelligence: Tesseract OCR text extraction + Google Gemini Flash clinical structuring.
          </p>
        </div>

        {ocrResult && aiResult && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setOcrResult(null);
              setAiResult(null);
            }}
            className="text-xs font-semibold text-slate-600"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Process Another Image
          </Button>
        )}
      </div>

      {/* STAGE 1: Upload & Patient Selection (Shown when not yet in review mode) */}
      {!ocrResult || !aiResult ? (
        <div className="space-y-6">
          {/* Patient Selection Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  1
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  Select or Register Patient
                </h3>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPatientModalOpen(true)}
                className="h-8 text-xs font-semibold text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                Register New Patient
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Select Existing Patient
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-medium"
                >
                  <option value="">-- Choose Patient from Directory --</option>
                  {filteredPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age}y, {p.gender}) — Ph: {p.phone}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPatient && (
                <div className="rounded-xl bg-blue-50/70 p-3 border border-blue-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-blue-950 block">
                      {selectedPatient.name}
                    </span>
                    <span className="text-blue-800 text-[11px]">
                      {selectedPatient.age} Years • {selectedPatient.gender} • {selectedPatient.phone}
                    </span>
                  </div>
                  <Badge variant="medical" className="text-[10px]">
                    Active Record
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Prescription Image Uploader with Quality Check & Preprocessing */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center space-x-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                2
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Upload &amp; Enhance Prescription Image
              </h3>
            </div>

            <ImageUploader onImageReady={handleImageReady} isLoading={isProcessing} />
          </div>

          {/* Action Button & Processing Feedback */}
          {originalImageUrl && (
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="text-sm font-bold text-blue-950 flex items-center gap-2 justify-center sm:justify-start">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Ready for AI Digitization
                </h4>
                <p className="text-xs text-blue-800">
                  Tesseract will extract raw OCR text &amp; Gemini Flash will structure the medical data.
                </p>
              </div>

              <Button
                variant="medical"
                size="lg"
                onClick={runPipeline}
                disabled={isProcessing || !selectedPatientId}
                className="h-12 px-8 font-bold shadow-lg shadow-blue-500/25"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    <span>Processing Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Bot className="h-5 w-5 mr-2" />
                    <span>Run OCR &amp; AI Digitization</span>
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Live Progress Bar during Pipeline */}
          {isProcessing && (
            <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-md space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  {processStep}
                </span>
                <span className="font-mono font-bold text-blue-600">{ocrProgress}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-300"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 text-center">
                Applying contrast sharpening &bull; Character segmentation &bull; Gemini Flash clinical extraction
              </p>
            </div>
          )}
        </div>
      ) : (
        /* STAGE 2: Doctor Review Workspace (Final Authority before saving) */
        selectedPatient &&
        originalImageUrl && (
          <ReviewWorkspace
            patient={selectedPatient}
            imageUrl={originalImageUrl}
            ocrResult={ocrResult}
            aiResult={aiResult}
          />
        )
      )}

      {/* Add Patient Modal */}
      <PatientModal
        open={patientModalOpen}
        onOpenChange={setPatientModalOpen}
        onSuccess={handlePatientCreated}
      />
    </div>
  );
}
