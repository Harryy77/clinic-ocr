import Link from "next/link";
import { notFound } from "next/navigation";
import { getPatientByIdAction } from "@/actions/patients";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  User,
  Phone,
  Calendar,
  FileText,
  UploadCloud,
  Star,
  Pill,
  Tag,
  ArrowLeft,
  ChevronRight,
  Stethoscope,
  Clock,
  Sparkles,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PatientDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PatientDetailPage({ params }: PatientDetailPageProps) {
  const { id } = await params;
  const patient = await getPatientByIdAction(id);

  if (!patient) {
    notFound();
  }

  const allPrescriptions = patient.prescriptions || [];
  const importantPrescriptions = allPrescriptions.filter((p) => p.important);
  const regularPrescriptions = allPrescriptions.filter((p) => !p.important);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back navigation & Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/patients"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back to Patients Directory</span>
        </Link>

        <Link href={`/upload`}>
          <Button variant="medical" size="sm" className="text-xs shadow-sm">
            <UploadCloud className="h-4 w-4 mr-1.5" />
            <span>Upload New Prescription</span>
          </Button>
        </Link>
      </div>

      {/* Patient Demographic Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-blue-500/20">
              {patient.name.charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-slate-900">{patient.name}</h1>
                <Badge variant="outline" className="text-xs text-blue-700 bg-blue-50">
                  {patient.gender}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Patient ID: <span className="font-mono">{patient.id.slice(0, 8)}</span> • Registered {formatDate(patient.created_at)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-6">
            <div>
              <span className="text-slate-400 font-medium block text-[11px]">Age</span>
              <span className="font-bold text-slate-800 text-sm">{patient.age} Years</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block text-[11px]">Phone</span>
              <span className="font-bold text-slate-800 text-sm">{patient.phone}</span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-slate-400 font-medium block text-[11px]">Total Records</span>
              <span className="font-bold text-blue-600 text-sm">
                {allPrescriptions.length} Prescriptions
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Prescription History Timeline */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Prescription History &amp; Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Complete archive of digitized handwritten prescriptions and clinical assessments.
            </p>
          </div>
        </div>

        {allPrescriptions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            <FileText className="h-10 w-10 mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-semibold">No prescriptions recorded yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Upload the first prescription photo to convert it into a structured digital record.
            </p>
            <Link href="/upload" className="mt-4 inline-block">
              <Button variant="medical" size="sm">
                <UploadCloud className="h-4 w-4 mr-1.5" />
                Upload Prescription
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ⭐ IMPORTANT / PINNED PRESCRIPTIONS SECTION */}
            {importantPrescriptions.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Important Pinned Prescriptions ({importantPrescriptions.length})
                  </span>
                </div>

                <div className="space-y-3">
                  {importantPrescriptions.map((pr) => (
                    <PrescriptionTimelineCard key={pr.id} prescription={pr} isPinned />
                  ))}
                </div>
              </div>
            )}

            {/* REGULAR PRESCRIPTIONS SECTION */}
            {regularPrescriptions.length > 0 && (
              <div className="space-y-3">
                {importantPrescriptions.length > 0 && (
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block pt-2">
                    All Prescriptions Timeline ({regularPrescriptions.length})
                  </span>
                )}

                <div className="space-y-3">
                  {regularPrescriptions.map((pr) => (
                    <PrescriptionTimelineCard key={pr.id} prescription={pr} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PrescriptionTimelineCard({
  prescription,
  isPinned = false,
}: {
  prescription: any;
  isPinned?: boolean;
}) {
  return (
    <Link href={`/prescriptions/${prescription.id}`} className="block group">
      <Card
        className={`hover:border-blue-400 hover:shadow-md transition-all ${
          isPinned ? "border-amber-300 bg-amber-50/20 shadow-sm" : ""
        }`}
      >
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                Prescription Visit
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-slate-600">
                {formatDate(prescription.created_at)}
              </span>
              {prescription.important && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-amber-50 text-amber-800 border-amber-300 font-semibold"
                >
                  <Star className="h-3 w-3 fill-amber-500 mr-1" /> Important
                </Badge>
              )}
            </div>

            <div className="flex items-center space-x-2 text-[11px] text-slate-500">
              <Clock className="h-3 w-3" />
              <span>{formatDateTime(prescription.created_at)}</span>
            </div>
          </div>

          {/* AI Clinical Summary */}
          {prescription.ai_summary && (
            <p className="text-xs text-slate-700 leading-relaxed font-sans">
              {prescription.ai_summary}
            </p>
          )}

          {/* Prescribed Medications Badges */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Medications:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {prescription.medicines_json && prescription.medicines_json.length > 0 ? (
                prescription.medicines_json.map((m: any, i: number) => (
                  <Badge
                    key={i}
                    variant={m.isUncertain ? "uncertain" : "medical"}
                    className="text-xs py-0.5 px-2.5 font-medium"
                  >
                    <Pill className="h-3 w-3 mr-1 text-blue-600" />
                    {m.name} {m.dosage ? `(${m.dosage})` : ""} — {m.frequency || ""}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No medications listed</span>
              )}
            </div>
          </div>

          {/* Doctor Notes & Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {prescription.tags &&
                prescription.tags.map((t: string) => (
                  <span
                    key={t}
                    className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                  >
                    #{t}
                  </span>
                ))}
            </div>

            <div className="flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
              <span>View Full Record &amp; Export PDF</span>
              <ChevronRight className="h-4 w-4 ml-0.5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
