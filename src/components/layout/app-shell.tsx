import * as React from "react";
import { Navbar } from "./navbar";
import { Toaster } from "sonner";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-slate-200/80 bg-white py-6 no-print text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} ClinicOCR — AI-Powered Medical Document Intelligence.</p>
          <p className="text-[11px] text-slate-400">
            For clinical assistance only. Doctor retains 100% final record authority.
          </p>
        </div>
      </footer>
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
