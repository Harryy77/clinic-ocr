"use client";

import * as React from "react";
import { MedicineItem } from "@/types/prescription";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Pill,
  Plus,
  Trash2,
  AlertCircle,
  Clock,
  FileText,
  CheckCircle2,
} from "lucide-react";

interface MedicineEditorProps {
  medicines: MedicineItem[];
  onChange: (medicines: MedicineItem[]) => void;
  readOnly?: boolean;
}

export function MedicineEditor({
  medicines,
  onChange,
  readOnly = false,
}: MedicineEditorProps) {
  const handleAddMedicine = () => {
    onChange([
      ...medicines,
      {
        name: "",
        dosage: "",
        frequency: "1-0-1 (Twice daily)",
        instructions: "After meals",
        isUncertain: false,
      },
    ]);
  };

  const handleUpdateMedicine = (
    index: number,
    field: keyof MedicineItem,
    value: any
  ) => {
    const updated = [...medicines];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    // If user edits the name and removes "Possibly", auto-clear uncertain flag
    if (field === "name") {
      if (typeof value === "string" && !value.toLowerCase().startsWith("possibly")) {
        updated[index].isUncertain = false;
      }
    }
    onChange(updated);
  };

  const handleDeleteMedicine = (index: number) => {
    const updated = medicines.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleToggleUncertain = (index: number) => {
    const updated = [...medicines];
    const current = updated[index];
    const nextUncertain = !current.isUncertain;
    let nextName = current.name;

    if (nextUncertain && !nextName.toLowerCase().startsWith("possibly")) {
      nextName = `Possibly ${nextName}`;
    } else if (!nextUncertain && nextName.toLowerCase().startsWith("possibly")) {
      nextName = nextName.replace(/^possibly\s+/i, "");
    }

    updated[index] = {
      ...current,
      name: nextName,
      isUncertain: nextUncertain,
    };
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header & Badges Overview */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="h-7 w-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
            <Pill className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Prescribed Medications ({medicines.length})
            </h4>
            <span className="text-[11px] text-slate-500">
              Smart recognition & dosage schedule
            </span>
          </div>
        </div>

        {!readOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddMedicine}
            className="h-8 text-xs font-semibold text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Medication
          </Button>
        )}
      </div>

      {/* Quick Badges Bar */}
      {medicines.length > 0 && (
        <div className="flex flex-wrap gap-1.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
          <span className="text-[11px] font-semibold text-slate-500 mr-1 self-center">
            Detected:
          </span>
          {medicines.map((m, i) => (
            <Badge
              key={i}
              variant={m.isUncertain ? "uncertain" : "medical"}
              className="text-xs py-0.5 px-2 font-medium cursor-default"
            >
              {m.isUncertain && <AlertCircle className="h-3 w-3 mr-1 text-amber-600" />}
              {m.name || "Unnamed"} {m.dosage ? `(${m.dosage})` : ""}
            </Badge>
          ))}
        </div>
      )}

      {/* Medicine Items List */}
      <div className="space-y-3">
        {medicines.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-500">
            <Pill className="h-8 w-8 mx-auto text-slate-300 mb-2" />
            <p className="text-xs">No medications registered yet.</p>
            {!readOnly && (
              <Button
                variant="link"
                size="sm"
                onClick={handleAddMedicine}
                className="text-xs text-blue-600 mt-1"
              >
                + Add first medicine
              </Button>
            )}
          </div>
        ) : (
          medicines.map((med, index) => (
            <div
              key={index}
              className={`p-3.5 rounded-xl border transition-all ${
                med.isUncertain
                  ? "border-amber-300 bg-amber-50/40 shadow-sm"
                  : "border-slate-200/90 bg-white shadow-sm hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center space-x-2 flex-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                    {index + 1}
                  </span>
                  {readOnly ? (
                    <span className="font-bold text-sm text-slate-900">
                      {med.name}
                    </span>
                  ) : (
                    <Input
                      placeholder="Medicine name (e.g., Augmentin 625mg)"
                      value={med.name}
                      onChange={(e) =>
                        handleUpdateMedicine(index, "name", e.target.value)
                      }
                      className={`h-9 font-semibold text-sm ${
                        med.isUncertain
                          ? "border-amber-400 focus-visible:ring-amber-400 bg-amber-50/30"
                          : ""
                      }`}
                    />
                  )}
                </div>

                {!readOnly && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleUncertain(index)}
                      title={
                        med.isUncertain
                          ? "Mark as verified/certain"
                          : "Flag as uncertain OCR reading"
                      }
                      className={`px-2 py-1 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        med.isUncertain
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {med.isUncertain ? (
                        <>
                          <AlertCircle className="h-3 w-3 text-amber-600" />
                          <span>Uncertain</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-slate-400" />
                          <span>Mark Uncertain</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteMedicine(index)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove medicine"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Dosage, Frequency, Instructions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Dosage
                  </label>
                  {readOnly ? (
                    <span className="text-xs text-slate-800 font-medium">
                      {med.dosage || "-"}
                    </span>
                  ) : (
                    <Input
                      placeholder="e.g. 625mg / 5ml"
                      value={med.dosage}
                      onChange={(e) =>
                        handleUpdateMedicine(index, "dosage", e.target.value)
                      }
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Frequency
                  </label>
                  {readOnly ? (
                    <span className="text-xs text-slate-800 font-medium">
                      {med.frequency || "-"}
                    </span>
                  ) : (
                    <Input
                      placeholder="e.g. 1-0-1 (Twice daily)"
                      value={med.frequency}
                      onChange={(e) =>
                        handleUpdateMedicine(index, "frequency", e.target.value)
                      }
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Instructions / Duration
                  </label>
                  {readOnly ? (
                    <span className="text-xs text-slate-800 font-medium">
                      {med.instructions || "-"}
                    </span>
                  ) : (
                    <Input
                      placeholder="e.g. After meals x 5 days"
                      value={med.instructions || ""}
                      onChange={(e) =>
                        handleUpdateMedicine(index, "instructions", e.target.value)
                      }
                      className="h-8 text-xs"
                    />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
