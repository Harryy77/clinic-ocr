"use client";

import * as React from "react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Phone, Calendar, UserPlus, Save, Loader2 } from "lucide-react";
import { CreatePatientInput, Patient } from "@/types/patient";
import { createPatientAction, updatePatientAction } from "@/actions/patients";
import { toast } from "sonner";

interface PatientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientToEdit?: Patient | null;
  onSuccess?: (patient: Patient) => void;
}

export function PatientModal({
  open,
  onOpenChange,
  patientToEdit,
  onSuccess,
}: PatientModalProps) {
  const [name, setName] = React.useState("");
  const [age, setAge] = React.useState("");
  const [gender, setGender] = React.useState<"Male" | "Female" | "Other">("Male");
  const [phone, setPhone] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (patientToEdit) {
      setName(patientToEdit.name);
      setAge(String(patientToEdit.age));
      setGender((patientToEdit.gender as any) || "Male");
      setPhone(patientToEdit.phone);
    } else {
      setName("");
      setAge("");
      setGender("Male");
      setPhone("");
    }
  }, [patientToEdit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter the patient's full name.");
      return;
    }
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum <= 0 || ageNum > 130) {
      toast.error("Please enter a valid age between 1 and 130.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    try {
      setIsLoading(true);
      if (patientToEdit) {
        const updated = await updatePatientAction(patientToEdit.id, {
          name: name.trim(),
          age: ageNum,
          gender,
          phone: phone.trim(),
        });
        if (updated) {
          toast.success("Patient record updated successfully.");
          onSuccess?.(updated);
          onOpenChange(false);
        } else {
          toast.error("Failed to update patient record.");
        }
      } else {
        const created = await createPatientAction({
          name: name.trim(),
          age: ageNum,
          gender,
          phone: phone.trim(),
        });
        toast.success(`Patient "${created.name}" registered successfully.`);
        onSuccess?.(created);
        onOpenChange(false);
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while saving the patient.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <div className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>
                {patientToEdit ? "Edit Patient Details" : "Register New Patient"}
              </DialogTitle>
              <DialogDescription>
                {patientToEdit
                  ? "Update patient demographic information."
                  : "Add a new patient to your clinic directory."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="e.g. Ramesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Age (Years) *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  type="number"
                  placeholder="e.g. 35"
                  min={1}
                  max={130}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="pl-9"
                required
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="medical"
            size="sm"
            disabled={isLoading}
            className="shadow-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5 mr-1.5" />
                <span>{patientToEdit ? "Update Patient" : "Save Patient"}</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
