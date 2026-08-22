"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PrescriptionWithPatient } from "@/types/prescription";
import { toggleImportantAction, deletePrescriptionAction, updatePrescriptionAction } from "@/actions/prescriptions";
import { PdfExport } from "@/components/prescription/pdf-export";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Star,
  Trash2,
  FileText,
  Pill,
  Sparkles,
  HelpCircle,
  Stethoscope,
  Clock,
  ShieldCheck,
  Tag,
  Save,
  CheckCircle2,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export function PrescriptionDetailClient({
  initialPrescription,
}: {
  initialPrescription: PrescriptionWithPatient;
}) {
  const router = useRouter();
  const [prescription, setPrescription] = React.useState(initialPrescription);
  const [isImportant, setIsImportant] = React.useState(prescription.important);
  const [isEditingNotes, setIsEditingNotes] = React.useState(false);
  const [doctorNotes, setDoctorNotes] = React.useState(prescription.doctor_notes || "");

  const handleToggleImportant = async () => {
    try {
      const nextVal = !isImportant;
      setIsImportant(nextVal);
      await toggleImportantAction(prescription.id);
      toast.success(nextVal ? "Marked as Important ⭐" : "Unmarked from Important");
    } catch (e) {
      toast.error("Failed to update status.");
    }
  };

  const handleSaveNotes = async () => {
    try {
      const updated = await updatePrescriptionAction(prescription.id, {
        doctor_notes: doctorNotes,
      });
      if (updated) {
        setPrescription((prev) => ({ ...prev, doctor_notes: doctorNotes }));
        setIsEditingNotes(false);
        toast.success("Doctor advice & notes updated!");
      }
    } catch (e) {
      toast.error("Failed to update doctor notes.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this prescription record permanently?")) {
      return;
    }
    try {
      await deletePrescriptionAction(prescription.id);
      toast.success("Prescription deleted.");
      router.push(`/patients/${prescription.patient_id}`);
    } catch (e) {
      toast.error("Failed to delete record.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm no-print">
        <div className="flex items-center space-x-3">
          <div className="h-11 w-11 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-slate-900">
                Prescription Record
              </h1>
              {isImportant && (
                <Badge
                  variant="outline"
                  className="bg-amber-50 text-amber-800 border-amber-300 font-semibold text-xs"
                >
                  <Star className="h-3 w-3 fill-amber-500 mr-1" /> Starred Important
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Patient: <span className="font-semibold text-slate-800">{prescription.patient?.name}</span> ({prescription.patient?.age}y, {prescription.patient?.gender}) • Date: {formatDate(prescription.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={handleToggleImportant}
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
            <span>{isImportant ? "Important ⭐" : "Mark Important"}</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200"
            title="Delete record"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tabs: Formatted Prescription & PDF Export vs. Raw OCR & Original Image */}
      <Tabs defaultValue="report" className="w-full">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 no-print">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="report" className="text-xs">
              <FileText className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
              Medical Report &amp; PDF Export
            </TabsTrigger>
            <TabsTrigger value="image_ocr" className="text-xs">
              <Sparkles className="h-3.5 w-3.5 mr-1.5 text-slate-600" />
              Original Image &amp; Raw OCR Comparison
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: Formatted PDF Report */}
        <TabsContent value="report" className="space-y-6 pt-4">
          <PdfExport prescription={prescription} />
        </TabsContent>

        {/* TAB 2: Image & Raw OCR Comparison */}
        <TabsContent value="image_ocr" className="space-y-6 pt-4 no-print">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Original Prescription Image */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Prescription Image Preserved
                </span>
                <span className="text-[11px] text-slate-400">
                  Confidence: {prescription.ocr_confidence || 90}%
                </span>
              </div>
              <div className="rounded-xl overflow-hidden bg-slate-900/5 p-2 flex items-center justify-center max-h-[600px] overflow-y-auto">
                <img
                  src={prescription.image_url}
                  alt="Prescription"
                  className="max-w-full rounded shadow-sm"
                />
              </div>
            </div>

            {/* Right: Raw OCR vs Corrected Text */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    AI Corrected &amp; Formatted Transcription
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[280px] overflow-y-auto">
                  {prescription.corrected_text}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Raw Tesseract OCR Text
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    Verbatim Extraction
                  </Badge>
                </div>
                <div className="rounded-xl bg-slate-50/70 p-4 border border-slate-200 text-xs font-mono text-slate-600 whitespace-pre-wrap leading-relaxed max-h-[240px] overflow-y-auto">
                  {prescription.raw_ocr}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
