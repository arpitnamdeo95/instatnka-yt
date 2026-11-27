"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Mail,
  Lock,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DEMO_CREDENTIALS, useAuth } from "@/lib/auth-context";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || "";
  const nextPath = searchParams.get("next") || "";
  const { loginWithCredentials } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const handleCredentialLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsError(false);
    const result = loginWithCredentials(email, password);
    if (!result.ok) {
      setIsError(true);
      setStatusMsg(result.error);
      return;
    }
    const target =
      nextPath || (result.user.role === "admin" ? "/admin" : "/dashboard");
    router.push(target);
  };

  const quickLogin = (type: "student" | "admin") => {
    const creds = DEMO_CREDENTIALS[type];
    setEmail(creds.email);
    setPassword(creds.password);
    const result = loginWithCredentials(creds.email, creds.password);
    if (result.ok) {
      router.push(type === "admin" ? "/admin" : "/dashboard");
    }
  };

  const handleGoogleLogin = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      setIsError(false);
      setStatusMsg(
        "Live Google OAuth activates once NEXT_PUBLIC_SUPABASE_URL is set in .env.local. Use the Student or Admin demo credentials above right now!"
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", nextPath || "/dashboard");
    if (refCode) callbackUrl.searchParams.set("ref", refCode);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl.toString() },
    });

    if (error) {
      setIsError(true);
      setStatusMsg(error.message);
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 shadow-xl shadow-blue-950/5 border-slate-200 bg-white">
      <div className="text-center mb-6">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#172554] text-[#FCD34D] shadow-md">
          <GraduationCap className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Sign in to InstantKA
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Access your <strong className="text-[#D97706]">7-day free trial</strong> or Admin Console
        </p>
      </div>

      {/* Email & Password Form */}
      <form onSubmit={handleCredentialLogin} className="space-y-3 mb-5">
        <div className="relative">
          <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
          />
        </div>
        <div className="relative">
          <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
          />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full">
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {/* Instant Demo Credentials Box */}
      <div className="rounded-2xl border border-[#1E3A8A]/15 bg-[#EFF6FF]/70 p-4 space-y-3 mb-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            Existing Demo Credentials
          </span>
          <Badge className="bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30 text-[10px]">
            1-Click Login
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => quickLogin("student")}
            className="rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-[#1E3A8A] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
              <UserCheck className="h-3.5 w-3.5" /> Student Login
            </div>
            <p className="text-[11px] text-slate-600 font-mono mt-1">
              student@instantka.com
            </p>
            <p className="text-[11px] text-slate-500 font-mono">Pass: Student@123</p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin("admin")}
            className="rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-[#D97706] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
              <Shield className="h-3.5 w-3.5" /> Admin Login
            </div>
            <p className="text-[11px] text-slate-600 font-mono mt-1">
              admin@instantka.com
            </p>
            <p className="text-[11px] text-slate-500 font-mono">Pass: Admin@123</p>
          </button>
        </div>
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-slate-400">Or with OAuth</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="md"
        isLoading={loading}
        onClick={handleGoogleLogin}
        className="w-full bg-white hover:bg-slate-50"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </Button>

      {statusMsg && (
        <div
          className={`mt-4 rounded-xl p-3 text-xs text-center ${
            isError ? "bg-red-50 text-red-700" : "bg-[#EFF6FF] text-[#1E3A8A]"
          }`}
        >
          {statusMsg}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-[#059669]" />
        <span>Max 2 active devices per account</span>
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-400">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="underline hover:text-slate-600">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-slate-600">
          Privacy Policy
        </Link>
        .
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[85vh] max-w-md flex-col justify-center px-4 py-12">
      <Suspense fallback={<Card className="p-8 text-center text-sm text-slate-500">Loading login...</Card>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
