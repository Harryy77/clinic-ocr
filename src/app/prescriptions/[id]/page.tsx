import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrescriptionByIdAction } from "@/actions/prescriptions";
import { PdfExport } from "@/components/prescription/pdf-export";
import { PrescriptionDetailClient } from "./detail-client";
import { ArrowLeft, User, Calendar, Star, FileText } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PrescriptionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function PrescriptionDetailPage({
  params,
}: PrescriptionDetailPageProps) {
  const { id } = await params;
  const prescription = await getPrescriptionByIdAction(id);

  if (!prescription) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between no-print">
        <Link
          href={prescription.patient_id ? `/patients/${prescription.patient_id}` : "/patients"}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span>Back to Patient History ({prescription.patient?.name || "Patient"})</span>
        </Link>
      </div>

      {/* Client Component with Interactive Controls & PDF Preview */}
      <PrescriptionDetailClient initialPrescription={prescription} />
    </div>
  );
}
