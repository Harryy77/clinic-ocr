"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  Users,
  UploadCloud,
  Search,
  Sparkles,
  Activity,
  Plus,
  Shield,
  Stethoscope,
  LogOut,
  User,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiKeyModal } from "@/components/settings/api-key-modal";
import { getCurrentUserAction, logoutAction } from "@/actions/auth";
import { SafeUser } from "@/types/user";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState<SafeUser | null>(null);

  React.useEffect(() => {
    getCurrentUserAction().then((u) => {
      setCurrentUser(u);
    });
  }, [pathname]);

  // Don't render Navbar on Login page
  if (pathname === "/login") {
    return null;
  }

  const handleLogout = async () => {
    toast.info("Signing out of ClinicOCR...");
    await logoutAction();
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: Activity },
    { label: "Patients", href: "/patients", icon: Users },
    { label: "Digitize Rx", href: "/upload", icon: UploadCloud },
    { label: "Search", href: "/search", icon: Search },
    ...(currentUser?.role === "admin"
      ? [{ label: "Team & Access", href: "/team", icon: Shield }]
      : []),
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

            {/* Quick Actions, User Profile & Settings */}
            <div className="flex items-center space-x-3">
              {currentUser && (
                <div className="hidden lg:flex items-center space-x-2.5 pl-2 border-l border-slate-200">
                  <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 leading-tight">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium capitalize flex items-center gap-1">
                      {currentUser.role === "admin" ? (
                        <span className="text-purple-700 font-semibold">Admin (Owner)</span>
                      ) : (
                        <span>{currentUser.role}</span>
                      )}
                    </span>
                  </div>
                </div>
              )}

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

              {currentUser && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="h-9 px-2 text-slate-500 hover:text-red-600 hover:bg-red-50 text-xs"
                  title="Sign out of ClinicOCR"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              )}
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
                  "flex flex-col items-center py-1 px-2.5 text-[10px] font-medium transition-colors",
                  isActive ? "text-blue-600 font-bold" : "text-slate-500"
                )}
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {currentUser && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-col items-center py-1 px-2.5 text-[10px] font-medium text-red-500"
            >
              <LogOut className="h-4 w-4 mb-0.5" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </header>

      <ApiKeyModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
