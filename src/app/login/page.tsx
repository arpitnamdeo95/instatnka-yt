"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, ArrowRight, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { brandConfig } from "@/config/brand";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/course";

  const [mode, setMode] = useState<"magic" | "password">("magic");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setIsError(false);
    setStatusMsg("");
    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", nextPath);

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

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsError(false);
    setStatusMsg("");

    const supabase = createClient();

    if (mode === "magic") {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      setLoading(false);
      if (error) {
        setIsError(true);
        setStatusMsg(error.message);
      } else {
        setStatusMsg("Magic login link sent! Check your email inbox.");
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (error) {
      setIsError(true);
      setStatusMsg(error.message);
    } else {
      router.push(nextPath);
    }
  };

  return (
    <Card className="p-6 sm:p-8 border-2 border-forest/15 bg-cream-2 space-y-5">
      <div className="text-center space-y-2">
        <Badge variant="violet" className="mx-auto">
          {brandConfig.name} Account
        </Badge>
        <h1 className="font-serif text-3xl text-forest">Sign in to Your Course</h1>
        <p className="text-xs sm:text-sm text-muted">
          Use Google or the email you used during checkout.
        </p>
      </div>

      {/* Google OAuth Button */}
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full bg-white hover:bg-sand"
        onClick={handleGoogleLogin}
        isLoading={loading}
      >
        <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        Continue with Google
      </Button>

      <div className="relative flex items-center justify-center">
        <span className="border-t border-forest/15 w-full" />
        <span className="bg-cream-2 px-3 text-[11px] font-mono uppercase text-muted">
          or email
        </span>
        <span className="border-t border-forest/15 w-full" />
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-sand p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode("magic")}
          className={`rounded-lg py-2 cursor-pointer ${
            mode === "magic" ? "bg-forest text-cream-2" : "text-muted"
          }`}
        >
          Email Magic Link
        </button>
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded-lg py-2 cursor-pointer ${
            mode === "password" ? "bg-forest text-cream-2" : "text-muted"
          }`}
        >
          Email &amp; Password
        </button>
      </div>

      <form onSubmit={handleEmailAuth} className="space-y-3">
        <div className="relative">
          <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
          />
        </div>

        {mode === "password" && (
          <div className="relative">
            <Lock className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
            />
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          {mode === "magic" ? "Send Magic Login Link" : "Sign In"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {statusMsg && (
        <p
          className={`rounded-xl p-3 text-xs font-medium ${
            isError
              ? "bg-red-50 border border-red-200 text-red-700"
              : "bg-peacock/10 border border-peacock/25 text-forest"
          }`}
        >
          {statusMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-forest/10 text-xs">
        <Link href="/forgot-access" className="font-semibold text-terracotta hover:underline">
          Forgot access? Resend link
        </Link>
        <a
          href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
            "Hi, I am having trouble logging in to InstantKA."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-peacock hover:underline"
        >
          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Help
        </a>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Suspense fallback={<div className="text-center text-sm text-muted">Loading login...</div>}>
          <LoginFormInner />
        </Suspense>
      </div>
    </div>
  );
}
