"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  Lock,
  Mail,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Key,
} from "lucide-react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      setIsLoading(true);
      const res = await loginAction({ email, password });

      if (res.success) {
        toast.success(`Welcome back, ${res.user?.name || "Doctor"}!`);
        router.push(nextUrl);
        router.refresh();
      } else {
        setErrorMsg(res.error || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An unexpected login error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutofillAdmin = () => {
    setEmail("admin@clinicocr.com");
    setPassword("admin123");
    setErrorMsg(null);
    toast.info("Filled default Admin credentials.");
  };

  return (
    <Card className="border-slate-200/90 shadow-lg">
      <CardContent className="p-6 sm:p-8 space-y-5">
        {errorMsg && (
          <div className="rounded-xl bg-red-50 p-3.5 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <span>⚠️ {errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="email"
                placeholder="doctor@clinic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 text-xs"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 text-xs"
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="medical"
            size="lg"
            disabled={isLoading}
            className="w-full h-11 text-xs font-bold shadow-md shadow-blue-500/25 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Clinic Workspace</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </>
            )}
          </Button>
        </form>

        {/* Quick 1-Click Demo / Admin Credentials */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-semibold flex items-center gap-1">
              <Key className="h-3 w-3 text-blue-600" /> Initial Admin Login:
            </span>
            <button
              type="button"
              onClick={handleAutofillAdmin}
              className="text-blue-600 hover:underline font-bold text-[11px]"
            >
              Autofill Credentials
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200 text-[11px] text-slate-600 font-mono flex items-center justify-between">
            <span>admin@clinicocr.com</span>
            <span className="text-slate-400">•</span>
            <span>admin123</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <FileText className="h-7 w-7" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Sign in to Clinic<span className="text-blue-600">OCR</span>
          </h2>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Authorized medical document intelligence &amp; prescription management portal.
          </p>
        </div>

        <React.Suspense
          fallback={
            <Card className="border-slate-200/90 shadow-lg p-8 text-center text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-blue-600 mb-2" />
              <p className="text-xs">Loading login portal...</p>
            </Card>
          }
        >
          <LoginForm />
        </React.Suspense>

        {/* Security Badge */}
        <div className="flex items-center justify-center space-x-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Encrypted Session &bull; RBAC Clinical Protection</span>
        </div>
      </div>
    </div>
  );
}
