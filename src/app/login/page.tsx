"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TrainFront, Smartphone, ShieldCheck, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || "";
  const nextPath = searchParams.get("next") || "/dashboard";
  const enablePhoneOtp = process.env.NEXT_PUBLIC_ENABLE_PHONE_OTP === "true";

  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleGoogleLogin = async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      setStatusMsg(
        "Supabase URL not configured in .env.local yet. Add NEXT_PUBLIC_SUPABASE_URL to enable live Google login."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", nextPath);
    if (refCode) callbackUrl.searchParams.set("ref", refCode);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
      },
    });

    if (error) {
      setStatusMsg(error.message);
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      setStatusMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.startsWith("+") ? phone : `+91${phone}` }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Could not send OTP");
      } else {
        setOtpSent(true);
        setStatusMsg("OTP sent to your mobile number.");
      }
    } catch {
      setStatusMsg("Network error sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 shadow-xl shadow-slate-200/70">
      <div className="text-center mb-8">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#14B8A6] text-white shadow-md">
          <TrainFront className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Welcome to InstantKA
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Sign in to start your <strong className="text-teal-600">7-day free trial</strong>
        </p>
      </div>

      {/* Google Login */}
      <Button
        type="button"
        variant="outline"
        size="lg"
        isLoading={loading}
        onClick={handleGoogleLogin}
        className="w-full mb-4 bg-white hover:bg-slate-50"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24">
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

      {/* Feature-flagged Phone OTP */}
      {enablePhoneOtp ? (
        <>
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-slate-400">Or with Phone OTP</span>
            </div>
          </div>

          <form onSubmit={handleSendOtp} className="space-y-3">
            <div className="relative">
              <Smartphone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {otpSent && (
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              {otpSent ? "Verify OTP" : "Send OTP"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </>
      ) : (
        <p className="text-center text-xs text-slate-400 mt-2">
          Phone OTP login is currently disabled pending DLT activation. Use Google login for instant access.
        </p>
      )}

      {statusMsg && (
        <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-800 text-center">
          {statusMsg}
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-teal-600" />
        <span>Max 2 active devices per account</span>
      </div>

      <p className="mt-4 text-center text-[11px] text-slate-400">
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
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <Suspense fallback={<Card className="p-8 text-center text-sm text-slate-500">Loading login...</Card>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
