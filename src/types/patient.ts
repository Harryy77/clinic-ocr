import type { Prescription } from "./prescription";

export type Gender = "Male" | "Female" | "Other";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  created_at: string;
}

export interface PatientWithPrescriptions extends Patient {
  prescriptions?: Prescription[];
  prescriptionCount?: number;
  lastVisit?: string;
}

export interface CreatePatientInput {
  name: string;
  age: number;
  gender: string;
  phone: string;
}
