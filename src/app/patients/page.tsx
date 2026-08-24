"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getPatientsAction, deletePatientAction } from "@/actions/patients";
import { Patient, PatientWithPrescriptions } from "@/types/patient";
import { PatientModal } from "@/components/patients/patient-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  UserPlus,
  Search,
  Phone,
  Calendar,
  FileText,
  Edit2,
  Trash2,
  ChevronRight,
  Plus,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function PatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = React.useState<PatientWithPrescriptions[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [patientToEdit, setPatientToEdit] = React.useState<Patient | null>(null);

  const fetchPatients = async () => {
    try {
      setIsLoading(true);
      const data = await getPatientsAction();
      setPatients(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load patients directory.");
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchPatients();
  }, []);

  const handleEdit = (p: Patient, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPatientToEdit(p);
    setModalOpen(true);
  };

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete patient "${name}" and all associated prescriptions?`)) {
      return;
    }
    try {
      const ok = await deletePatientAction(id);
      if (ok) {
        toast.success(`Patient "${name}" deleted.`);
        setPatients((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      toast.error("Failed to delete patient.");
    }
  };

  const handleCardClick = (patientId: string) => {
    router.push(`/patients/${patientId}`);
  };

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      p.gender.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="h-7 w-7 text-blue-600" />
            Patient Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your clinic patients and click on any patient to view their complete prescription history.
          </p>
        </div>

        <Button
          variant="medical"
          size="sm"
          onClick={() => {
            setPatientToEdit(null);
            setModalOpen(true);
          }}
          className="h-10 text-xs font-semibold shadow-sm"
        >
          <UserPlus className="h-4 w-4 mr-1.5" />
          <span>Register New Patient</span>
        </Button>
      </div>

      {/* Search Bar & Filter */}
      <div className="flex items-center space-x-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search patient by name, phone, or gender..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
        <Badge variant="outline" className="text-xs text-slate-600">
          {filtered.length} Patients
        </Badge>
      </div>

      {/* Patients Grid / List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
          <p className="text-xs font-semibold">Loading patient directory...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          <Users className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-semibold">No patients found</p>
          <p className="text-xs text-slate-400 mt-1">
            {searchQuery
              ? "No patients matched your search query."
              : "Register your first clinic patient to begin."}
          </p>
          <Button
            variant="medical"
            size="sm"
            onClick={() => {
              setPatientToEdit(null);
              setModalOpen(true);
            }}
            className="mt-4"
          >
            <UserPlus className="h-4 w-4 mr-1.5" />
            Register Patient
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((patient) => (
            <div
              key={patient.id}
              onClick={() => handleCardClick(patient.id)}
              className="cursor-pointer group"
            >
              <Card className="hover:border-blue-400 hover:shadow-md transition-all h-full flex flex-col justify-between border-slate-200">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        {patient.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {patient.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {patient.age} Years • {patient.gender}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleEdit(patient, e)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-100"
                        title="Edit Patient"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(patient.id, patient.name, e)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-100"
                        title="Delete Patient"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-semibold text-blue-700">
                        {patient.prescriptionCount || 0} Prescription(s)
                      </span>
                    </div>
                    {patient.lastVisit && (
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Last Visit: {formatDate(patient.lastVisit)}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs font-semibold text-blue-600 border-t border-slate-100 group-hover:text-blue-700">
                    <span>View Prescriptions &amp; Details</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Patient Register / Edit Modal */}
      <PatientModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        patientToEdit={patientToEdit}
        onSuccess={() => {
          fetchPatients();
          setModalOpen(false);
        }}
      />
    </div>
  );
}
