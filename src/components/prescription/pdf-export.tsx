"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { PrescriptionWithPatient } from "@/types/prescription";
import { Printer, Download, FileText, CheckCircle2, Stethoscope } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";

interface PdfExportProps {
  prescription: PrescriptionWithPatient;
}

export function PdfExport({ prescription }: PdfExportProps) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const reportRef = React.useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;

    try {
      setIsGenerating(true);
      toast.info("Generating PDF prescription report...");

      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const patientName = prescription.patient?.name || "Patient";
      pdf.save(`Prescription_${patientName.replace(/\s+/g, "_")}_${prescription.id.slice(0, 8)}.pdf`);
      toast.success("Prescription PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF. You can also use the Print button to Save as PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Export Action Buttons */}
      <div className="flex items-center space-x-2 no-print">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrint}
          className="h-9 text-xs font-semibold text-slate-700 border-slate-200 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
          <span>Print Document</span>
        </Button>

        <Button
          variant="medical"
          size="sm"
          onClick={handleDownloadPdf}
          disabled={isGenerating}
          className="h-9 text-xs font-semibold shadow-sm"
        >
          <Download className="h-4 w-4 mr-1.5" />
          <span>{isGenerating ? "Preparing PDF..." : "Export as PDF"}</span>
        </Button>
      </div>

      {/* Formatted Medical Prescription Document Template for Print & PDF */}
      <div
        ref={reportRef}
        className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm print-card text-slate-900 font-sans"
        style={{ maxWidth: "800px", margin: "0 auto" }}
      >
        {/* Clinic Header */}
        <div className="flex items-start justify-between border-b-2 border-blue-600 pb-5 mb-6">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
              Rx
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                CLINIC OCR MEDICAL CARE
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                Comprehensive Outpatient &amp; Digital Health Practice
              </p>
              <p className="text-[11px] text-slate-400">
                Digitized via ClinicOCR Medical Intelligence
              </p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Date: {formatDate(prescription.created_at)}</p>
            <p className="text-[11px] text-slate-500">Record ID: {prescription.id.slice(0, 12)}</p>
          </div>
        </div>

        {/* Patient Demographic Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-6 text-xs">
          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">
              Patient Name
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {prescription.patient?.name || "Patient"}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">
              Age / Gender
            </span>
            <span className="font-semibold text-slate-800">
              {prescription.patient?.age ? `${prescription.patient.age} Yrs` : "-"} / {prescription.patient?.gender || "-"}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">
              Contact Phone
            </span>
            <span className="font-semibold text-slate-800">
              {prescription.patient?.phone || "-"}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">
              Prescription Date
            </span>
            <span className="font-semibold text-slate-800">
              {formatDate(prescription.created_at)}
            </span>
          </div>
        </div>

        {/* AI Clinical Summary */}
        {prescription.ai_summary && (
          <div className="mb-6 p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs">
            <h4 className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
              <Stethoscope className="h-3.5 w-3.5 text-blue-600" />
              Clinical Summary &amp; Assessment
            </h4>
            <p className="text-slate-700 leading-relaxed">{prescription.ai_summary}</p>
          </div>
        )}

        {/* Structured Rx Table */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span className="text-blue-600 font-serif text-lg font-bold">℞</span>
              Prescribed Medications
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {prescription.medicines_json?.length || 0} items
            </span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600">
                <th className="py-2.5 px-3 font-bold">#</th>
                <th className="py-2.5 px-3 font-bold">Medicine Name</th>
                <th className="py-2.5 px-3 font-bold">Dosage</th>
                <th className="py-2.5 px-3 font-bold">Frequency</th>
                <th className="py-2.5 px-3 font-bold">Instructions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prescription.medicines_json && prescription.medicines_json.length > 0 ? (
                prescription.medicines_json.map((med, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {med.name}
                      {med.isUncertain && (
                        <span className="ml-1.5 text-[10px] text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                          Review
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-700">{med.dosage || "-"}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-700">{med.frequency || "-"}</td>
                    <td className="py-2.5 px-3 text-slate-600">{med.instructions || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400 italic">
                    No medication lines recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Doctor Personal Notes & Advice */}
        {prescription.doctor_notes && (
          <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <h4 className="font-bold text-slate-800 mb-1">Doctor Advice &amp; Notes:</h4>
            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
              {prescription.doctor_notes}
            </p>
          </div>
        )}

        {/* Tags */}
        {prescription.tags && prescription.tags.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 mr-1 self-center">
              Clinical Tags:
            </span>
            {prescription.tags.map((t, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Footer & Signature Space */}
        <div className="pt-8 border-t border-slate-200 flex items-end justify-between text-xs text-slate-500">
          <div>
            <p className="font-medium text-slate-700">ClinicOCR Digital Health Platform</p>
            <p className="text-[10px] text-slate-400">
              Verified record generated at {formatDateTime(prescription.created_at)}
            </p>
          </div>

          <div className="text-center w-48">
            <div className="h-10 border-b border-slate-300 mb-1 flex items-center justify-center italic text-slate-400 font-serif">
              [ Doctor Signature ]
            </div>
            <p className="font-bold text-slate-800">Authorized Medical Officer</p>
            <p className="text-[10px] text-slate-400">Registration Verified</p>
          </div>
        </div>
      </div>
    </div>
  );
}
