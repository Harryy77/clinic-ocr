"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MedicineEditor } from "./medicine-editor";
import { Patient } from "@/types/patient";
import { MedicineItem, OcrProcessResult, GeminiExtractionResult } from "@/types/prescription";
import { savePrescriptionAction } from "@/actions/prescriptions";
import {
  Save,
  Star,
  Sparkles,
  FileText,
  AlertCircle,
  CheckCircle2,
  Tag,
  Stethoscope,
  ZoomIn,
  ZoomOut,
  Maximize2,
  HelpCircle,
  Plus,
  X,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

interface ReviewWorkspaceProps {
  patient: Patient;
  imageUrl: string;
  ocrResult: OcrProcessResult;
  aiResult: GeminiExtractionResult;
  onSaved?: (prescriptionId: string) => void;
}

export function ReviewWorkspace({
  patient,
  imageUrl,
  ocrResult,
  aiResult,
  onSaved,
}: ReviewWorkspaceProps) {
  const router = useRouter();

  // Doctor Editable State
  const [correctedText, setCorrectedText] = React.useState(aiResult.corrected_text);
  const [summary, setSummary] = React.useState(aiResult.summary);
  const [medicines, setMedicines] = React.useState<MedicineItem[]>(aiResult.medicines);
  const [importantFindings, setImportantFindings] = React.useState<string[]>(aiResult.important_findings);
  const [tags, setTags] = React.useState<string[]>(aiResult.tags || []);
  const [doctorNotes, setDoctorNotes] = React.useState("");
  const [isImportant, setIsImportant] = React.useState(false);
  const [newTagInput, setNewTagInput] = React.useState("");
  const [newFindingInput, setNewFindingInput] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);

  // Image Zoom State
  const [zoomLevel, setZoomLevel] = React.useState(1);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim();
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setNewTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAddFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFindingInput.trim()) return;
    setImportantFindings([...importantFindings, newFindingInput.trim()]);
    setNewFindingInput("");
  };

  const handleRemoveFinding = (index: number) => {
    setImportantFindings(importantFindings.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (medicines.length === 0 && !correctedText.trim()) {
      toast.error("Please ensure the prescription contains structured medication or text.");
      return;
    }

    try {
      setIsSaving(true);
      const saved = await savePrescriptionAction({
        patient_id: patient.id,
        image_url: imageUrl,
        raw_ocr: ocrResult.raw_text,
        corrected_text: correctedText,
        ai_summary: summary,
        medicines_json: medicines,
        doctor_notes: doctorNotes.trim() || undefined,
        tags,
        important: isImportant,
        ocr_confidence: ocrResult.confidence,
      });

      toast.success("Prescription record saved successfully to patient history!");
      if (onSaved) {
        onSaved(saved.id);
      } else {
        router.push(`/patients/${patient.id}`);
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error("Failed to save prescription. Please check database connection.");
    } finally {
      setIsSaving(false);
    }
  };

  // OCR Confidence Indicator Helpers
  const confidenceColor =
    ocrResult.confidenceRating === "Excellent"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : ocrResult.confidenceRating === "Good"
      ? "text-blue-700 bg-blue-50 border-blue-200"
      : "text-amber-700 bg-amber-50 border-amber-300";

  return (
    <div className="space-y-6">
      {/* Top Action & Verification Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">
                Doctor Review Workspace
              </h3>
              <Badge variant="outline" className={`text-xs font-semibold ${confidenceColor}`}>
                OCR: {ocrResult.confidenceRating} ({ocrResult.confidence}%)
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              Patient: <span className="font-semibold text-slate-700">{patient.name}</span> ({patient.age}y, {patient.gender}) • Phone: {patient.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={() => setIsImportant(!isImportant)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
              isImportant
                ? "bg-amber-50 text-amber-800 border-amber-300 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                isImportant ? "fill-amber-500 text-amber-500" : "text-slate-400"
              }`}
            />
            <span>{isImportant ? "Marked Important" : "Mark as Important"}</span>
          </button>

          <Button
            variant="medical"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="h-10 px-5 text-xs font-bold shadow-md"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                <span>Saving Record...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-1.5" />
                <span>Confirm &amp; Save Record</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Split Grid: Left = Zoomable Image, Right = AI Medical Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Zoomable Image Viewer (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col h-[750px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Prescription Document
            </span>
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setZoomLevel(Math.max(0.6, zoomLevel - 0.2))}
                className="p-1 rounded text-slate-500 hover:bg-slate-100"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-[11px] font-mono text-slate-500 px-1">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel(Math.min(2.5, zoomLevel + 0.2))}
                className="p-1 rounded text-slate-500 hover:bg-slate-100"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-1 rounded text-slate-500 hover:bg-slate-100"
                title="Reset Zoom"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto rounded-xl border border-slate-100 bg-slate-900/5 p-2 flex items-center justify-center">
            <div
              className="transition-transform duration-150 origin-top"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <img
                src={imageUrl}
                alt="Prescription"
                className="max-w-full rounded shadow-sm"
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Scroll or zoom to inspect doctor&apos;s handwriting</span>
            <span className="flex items-center gap-1 text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" /> Preserved in records
            </span>
          </div>
        </div>

        {/* Right Column: AI Extraction & Verification Tabs (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          <Tabs defaultValue="structured" className="w-full">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <TabsList className="bg-slate-100/80">
                <TabsTrigger value="structured" className="text-xs">
                  <Sparkles className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Structured Medications &amp; Summary
                </TabsTrigger>
                <TabsTrigger value="transcription" className="text-xs">
                  <FileText className="h-3.5 w-3.5 mr-1.5 text-slate-600" />
                  Formatted Transcription
                </TabsTrigger>
                <TabsTrigger value="raw_ocr" className="text-xs">
                  <HelpCircle className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                  Raw Tesseract OCR
                </TabsTrigger>
              </TabsList>
            </div>

            {/* TAB 1: Structured Medications, Summary, Tags, Notes */}
            <TabsContent value="structured" className="space-y-5 pt-2">
              {/* Clinical Summary */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>AI Clinical Summary</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Editable by doctor
                  </span>
                </label>
                <Textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={2}
                  className="text-xs font-sans leading-relaxed min-h-[64px]"
                  placeholder="Clinical summary of presentation and regimen..."
                />
              </div>

              {/* Medicine Editor with Badges & Uncertainty Tagging */}
              <MedicineEditor medicines={medicines} onChange={setMedicines} />

              {/* Important Findings */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Important Findings &amp; Clinical Alerts</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {importantFindings.length} alert(s)
                  </span>
                </label>

                <div className="space-y-1.5">
                  {importantFindings.map((finding, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-2 border border-slate-200/70 text-xs text-slate-800"
                    >
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                        <span>{finding}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFinding(idx)}
                        className="text-slate-400 hover:text-red-600 p-0.5"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  <form onSubmit={handleAddFinding} className="flex gap-2">
                    <Input
                      placeholder="Add critical note / allergy / precaution..."
                      value={newFindingInput}
                      onChange={(e) => setNewFindingInput(e.target.value)}
                      className="h-8 text-xs font-sans"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs px-3 text-blue-600"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add
                    </Button>
                  </form>
                </div>
              </div>

              {/* Prescription Tags (Phase 2) */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Prescription Tags</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Categorization &amp; Quick Filter
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="medical"
                      className="text-xs py-1 px-2.5 flex items-center gap-1.5 font-medium"
                    >
                      <Tag className="h-3 w-3" />
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-red-600 ml-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}

                  <form onSubmit={handleAddTag} className="inline-flex gap-1.5 items-center">
                    <Input
                      placeholder="+ Add tag (e.g. Fever)"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      className="h-7 w-32 text-xs"
                    />
                  </form>
                </div>
              </div>

              {/* Doctor Personal Notes */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700">
                  Doctor Personal Notes &amp; Advice
                </label>
                <Textarea
                  placeholder="e.g. Follow-up after 5 days if fever persists. Increase fluid intake. Avoid chilled water."
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  rows={2}
                  className="text-xs font-sans leading-relaxed"
                />
              </div>
            </TabsContent>

            {/* TAB 2: Clean Formatted Transcription */}
            <TabsContent value="transcription" className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">
                  AI Corrected Prescription Transcription
                </label>
                <span className="text-[11px] text-slate-400">
                  Includes full diagnosis, Rx, and advice
                </span>
              </div>
              <Textarea
                value={correctedText}
                onChange={(e) => setCorrectedText(e.target.value)}
                rows={16}
                className="text-xs font-mono leading-relaxed"
                placeholder="Full corrected transcription..."
              />
            </TabsContent>

            {/* TAB 3: Raw Tesseract OCR Output */}
            <TabsContent value="raw_ocr" className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-700 block">
                    Raw Tesseract OCR Text
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Unmodified first-stage character extraction
                  </span>
                </div>
                <Badge variant="outline" className={`text-xs ${confidenceColor}`}>
                  Confidence: {ocrResult.confidence}%
                </Badge>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[360px] overflow-y-auto">
                  {ocrResult.raw_text || "No raw text detected."}
                </pre>
              </div>

              {/* Word Confidence Breakdown */}
              {ocrResult.words && ocrResult.words.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Detected Word Token Confidences:
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto">
                    {ocrResult.words.map((w, idx) => (
                      <span
                        key={idx}
                        className={`text-[11px] px-1.5 py-0.5 rounded font-mono ${
                          w.confidence >= 80
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : w.confidence >= 60
                            ? "bg-blue-50 text-blue-800 border border-blue-200"
                            : "bg-amber-100 text-amber-900 border border-amber-300 font-bold"
                        }`}
                        title={`Confidence: ${w.confidence}%`}
                      >
                        {w.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Bottom Save Action Button */}
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Nothing is saved until you click Save Record</span>
            </div>

            <Button
              variant="medical"
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
              className="h-10 px-6 font-bold shadow-md"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  <span>Saving Record...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-1.5" />
                  <span>Save to Neon Database</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
