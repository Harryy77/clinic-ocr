"use client";

import * as React from "react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Key, CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface ApiKeyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiKeyModal({ open, onOpenChange }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = React.useState("");
  const [hasSavedKey, setHasSavedKey] = React.useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem("CLINIC_OCR_GEMINI_KEY") || "";
    setApiKey(saved);
    setHasSavedKey(Boolean(saved));
  }, [open]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      localStorage.removeItem("CLINIC_OCR_GEMINI_KEY");
      setHasSavedKey(false);
      toast.info("Using system default / fallback medical parser.");
      onOpenChange(false);
      return;
    }

    localStorage.setItem("CLINIC_OCR_GEMINI_KEY", apiKey.trim());
    setHasSavedKey(true);
    toast.success("Google Gemini API Key saved successfully!");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <div className="flex items-center space-x-2">
          <div className="h-9 w-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle>AI Engine Settings</DialogTitle>
            <DialogDescription>
              Configure Google Gemini Flash for medical prescription intelligence.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="space-y-4 py-2">
        <div className="rounded-lg bg-slate-50 p-3.5 border border-slate-200 text-xs text-slate-600 space-y-2">
          <div className="flex items-center font-medium text-slate-800 space-x-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>AI Privacy & Clinical Safety</span>
          </div>
          <p>
            Your API key is stored securely in your browser session and used to process OCR extractions directly with Google Gemini Flash.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
            <span>Gemini API Key</span>
            {hasSavedKey && (
              <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Active Key Configured
              </span>
            )}
          </label>
          <div className="relative">
            <Key className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="pl-9 text-sm font-mono"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Leave blank to utilize the server environment key or the smart built-in offline clinical parser.
          </p>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button variant="medical" size="sm" onClick={handleSave}>
          Save Configuration
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
