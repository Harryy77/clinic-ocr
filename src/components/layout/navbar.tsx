"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Users,
  UploadCloud,
  Search,
  Settings,
  Sparkles,
  Activity,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiKeyModal } from "@/components/settings/api-key-modal";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  const navItems = [
    { label: "Dashboard", href: "/", icon: Activity },
    { label: "Patients", href: "/patients", icon: Users },
    { label: "Digitize Prescription", href: "/upload", icon: UploadCloud },
    { label: "Search", href: "/search", icon: Search },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo & Brand */}
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-2.5 group">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-base font-bold tracking-tight text-slate-900">
                      Clinic<span className="text-blue-600">OCR</span>
                    </span>
                    <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 border border-blue-200/50">
                      v2.0
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium -mt-0.5 hidden sm:inline-block">
                    Medical Prescription Intelligence
                  </span>
                </div>
              </Link>

              {/* Navigation Tabs */}
              <nav className="hidden md:flex items-center space-x-1 pl-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center space-x-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all",
                        isActive
                          ? "bg-blue-50 text-blue-700 shadow-sm"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                      )}
                    >
                      <Icon className={cn("h-4 w-4", isActive ? "text-blue-600" : "text-slate-400")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Quick Actions & Settings */}
            <div className="flex items-center space-x-2.5">
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex text-xs h-9 text-slate-600 border-slate-200 hover:bg-slate-50"
                onClick={() => setSettingsOpen(true)}
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-600 mr-1.5" />
                <span>AI Config</span>
              </Button>

              <Link href="/upload">
                <Button variant="medical" size="sm" className="h-9 text-xs shadow-sm">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  <span>Upload Rx</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-around border-t border-slate-100 py-1.5 bg-slate-50/50">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center py-1 px-3 text-[10px] font-medium transition-colors",
                  isActive ? "text-blue-600 font-bold" : "text-slate-500"
                )}
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      <ApiKeyModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
