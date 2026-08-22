import Link from "next/link";
import { getPatientsAction } from "@/actions/patients";
import { getPrescriptionsAction } from "@/actions/prescriptions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  FileText,
  Star,
  Zap,
  UploadCloud,
  UserPlus,
  ArrowRight,
  Search,
  CheckCircle2,
  Clock,
  Pill,
  ChevronRight,
  Activity,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [patients, prescriptions] = await Promise.all([
    getPatientsAction(),
    getPrescriptionsAction(),
  ]);

  const totalPatients = patients.length;
  const totalPrescriptions = prescriptions.length;
  const importantCount = prescriptions.filter((p) => p.important).length;
  const recentPrescriptions = prescriptions.slice(0, 6);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 p-6 sm:p-10 text-white shadow-xl shadow-blue-600/15">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-md border border-white/20">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>AI Prescription Digitization Platform Active</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              ClinicOCR Workspace
            </h1>
            <p className="text-xs sm:text-sm text-blue-50 leading-relaxed max-w-xl">
              Convert handwritten prescriptions into structured digital medical records using Tesseract OCR &amp; Google Gemini Flash with doctor verification authority.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/upload">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white text-blue-700 hover:bg-blue-50 font-bold shadow-md shadow-black/10 h-11 px-5"
              >
                <UploadCloud className="h-4.5 w-4.5 mr-2 text-blue-600" />
                <span>Digitize Prescription</span>
              </Button>
            </Link>
            <Link href="/patients">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 font-semibold backdrop-blur-sm h-11 px-5"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                <span>Patient Directory</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-48 -bottom-16 h-48 w-48 rounded-full bg-cyan-400/20 blur-xl pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="hover:border-blue-300 transition-colors">
          <CardContent className="p-5 flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Patients
              </p>
              <h3 className="text-2xl font-black text-slate-900">{totalPatients}</h3>
              <p className="text-[11px] text-emerald-600 font-medium">Directory active</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-blue-300 transition-colors">
          <CardContent className="p-5 flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 flex-shrink-0">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Prescriptions
              </p>
              <h3 className="text-2xl font-black text-slate-900">{totalPrescriptions}</h3>
              <p className="text-[11px] text-blue-600 font-medium">Structured &amp; searchable</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-amber-300 transition-colors">
          <CardContent className="p-5 flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 flex-shrink-0">
              <Star className="h-6 w-6 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Important Records
              </p>
              <h3 className="text-2xl font-black text-slate-900">{importantCount}</h3>
              <p className="text-[11px] text-amber-700 font-medium">Pinned to top</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-emerald-300 transition-colors">
          <CardContent className="p-5 flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Digitization Speed
              </p>
              <h3 className="text-2xl font-black text-slate-900">&lt; 15s</h3>
              <p className="text-[11px] text-emerald-600 font-medium">Tesseract + Gemini</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Layout: Left = Recent Prescriptions, Right = Quick Patient List & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Recent Prescriptions (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                Recent Digitized Prescriptions
              </h2>
              <p className="text-xs text-slate-500">
                Latest prescriptions processed with OCR &amp; structured by AI
              </p>
            </div>
            <Link
              href="/search"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentPrescriptions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
                <FileText className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-semibold">No prescriptions digitized yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Upload a handwritten prescription photo or test with 1-click sample prescriptions.
                </p>
                <Link href="/upload" className="mt-4 inline-block">
                  <Button variant="medical" size="sm">
                    <UploadCloud className="h-4 w-4 mr-1.5" />
                    Upload First Prescription
                  </Button>
                </Link>
              </div>
            ) : (
              recentPrescriptions.map((pr) => (
                <Link
                  key={pr.id}
                  href={`/prescriptions/${pr.id}`}
                  className="block group"
                >
                  <Card className="hover:border-blue-400 hover:shadow-md transition-all">
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">
                              {pr.patient?.name || "Patient Record"}
                            </span>
                            {pr.patient && (
                              <span className="text-xs text-slate-500 font-medium">
                                ({pr.patient.age}y, {pr.patient.gender})
                              </span>
                            )}
                            {pr.important && (
                              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            )}
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-sans">
                            {pr.ai_summary || pr.corrected_text.slice(0, 140)}
                          </p>

                          {/* Medicine Badges */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <Pill className="h-3.5 w-3.5 text-blue-600 mr-0.5" />
                            {pr.medicines_json && pr.medicines_json.length > 0 ? (
                              pr.medicines_json.slice(0, 3).map((m, i) => (
                                <Badge
                                  key={i}
                                  variant={m.isUncertain ? "uncertain" : "medical"}
                                  className="text-[11px] py-0 px-2 font-medium"
                                >
                                  {m.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                General Rx
                              </span>
                            )}
                            {pr.medicines_json && pr.medicines_json.length > 3 && (
                              <span className="text-[10px] font-semibold text-slate-500">
                                +{pr.medicines_json.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-between self-stretch pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <span className="text-[11px] text-slate-400 font-medium">
                            {formatDate(pr.created_at)}
                          </span>
                          <div className="flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                            <span>View Record</span>
                            <ChevronRight className="h-4 w-4 ml-0.5" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Patients Directory Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Clinic Patients
              </h2>
              <p className="text-xs text-slate-500">
                Patient directory &amp; prescription counts
              </p>
            </div>
            <Link
              href="/patients"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-sm">
            {patients.slice(0, 5).map((p) => (
              <Link
                key={p.id}
                href={`/patients/${p.id}`}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/70 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      {p.name}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {p.age}y, {p.gender} • {p.phone}
                    </p>
                  </div>
                </div>

                <Badge variant="outline" className="text-[10px] text-slate-600 font-semibold">
                  {p.prescriptionCount || 0} Rx
                </Badge>
              </Link>
            ))}

            <div className="pt-2">
              <Link href="/patients" className="block">
                <Button variant="outline" size="sm" className="w-full text-xs font-semibold">
                  <Users className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  Manage Patient Directory
                </Button>
              </Link>
            </div>
          </div>

          {/* Quick Upload Tip Card */}
          <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 to-cyan-50/50 p-4 text-xs space-y-2">
            <div className="flex items-center space-x-1.5 font-bold text-blue-950">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>Doctor-in-the-Loop Authority</span>
            </div>
            <p className="text-blue-900/80 leading-relaxed text-[11px]">
              Every OCR extraction and AI analysis is presented in the Doctor Review Workspace for verification before saving to your records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
