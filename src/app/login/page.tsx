"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  PlayCircle,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { brandConfig } from "@/config/brand";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Mascot } from "@/components/ui/Mascot";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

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
    const callbackUrl = new URL("/auth/callback", brandConfig.domain);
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
      try {
        const res = await fetch("/api/auth/magic-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), next: nextPath }),
        });
        const d = await res.json();
        setLoading(false);
        if (!res.ok) {
          setIsError(true);
          setStatusMsg(d.error || "Could not send login link.");
        } else {
          setStatusMsg("Magic login link sent from noreply@instantka.com! Check your inbox.");
        }
      } catch {
        setLoading(false);
        setIsError(true);
        setStatusMsg("Network error sending login link.");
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
      window.location.assign(nextPath);
    }
  };

  const handleTempPreviewLogin = async (targetPath: string) => {
    setMode("password");
    setEmail("admin@instantka.com");
    setPassword("InstantKA@2026");
    setLoading(true);
    setIsError(false);
    setStatusMsg("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: "admin@instantka.com",
      password: "InstantKA@2026",
    });

    if (error) {
      setLoading(false);
      setIsError(true);
      setStatusMsg(error.message);
    } else {
      window.location.assign(targetPath);
    }
  };

  return (
    <Card className="p-6 sm:p-8 bg-cream-2 space-y-5 border-forest/15">
      <div className="text-center space-y-2">
        <Badge variant="violet" className="mx-auto">
          <Sparkles className="h-3 w-3" /> {brandConfig.name} Account
        </Badge>
        <h1 className="font-serif text-3xl font-bold text-forest">Sign In to Continue</h1>
        <p className="text-xs sm:text-sm text-muted">
          Access your video lessons, slide e-books, and private revision notes.
        </p>
      </div>

      {/* Google OAuth Button */}
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full bg-white text-forest hover:bg-forest hover:text-white border-forest/20"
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
        <span className="bg-cream-2 px-3 text-[11px] font-mono uppercase text-muted shrink-0">
          or use email
        </span>
        <span className="border-t border-forest/15 w-full" />
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-sand/70 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode("magic")}
          className={`rounded-lg py-2 transition-all cursor-pointer ${
            mode === "magic"
              ? "bg-forest text-white shadow-xs"
              : "text-muted hover:text-forest"
          }`}
        >
          Email Magic Link
        </button>
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded-lg py-2 transition-all cursor-pointer ${
            mode === "password"
              ? "bg-forest text-white shadow-xs"
              : "text-muted hover:text-forest"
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
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink focus:outline-none focus:border-forest"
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
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink focus:outline-none focus:border-forest"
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
              ? "bg-red-500/10 border border-red-500/25 text-red-700"
              : "bg-peacock/10 border border-peacock/25 text-forest"
          }`}
        >
          {statusMsg}
        </p>
      )}

      {/* Temporary Preview Account Box (Remove before public ad launch) */}
      <div className="rounded-2xl border border-gold/45 bg-gold/10 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-forest">
            Temporary Preview Login
          </span>
          <span className="text-[10px] font-semibold text-terracotta">Remove before launch</span>
        </div>
        <div className="text-xs font-mono text-forest/90 space-y-0.5">
          <p>
            Email: <strong>admin@instantka.com</strong>
          </p>
          <p>
            Password: <strong>InstantKA@2026</strong>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            type="button"
            variant="teal"
            size="sm"
            onClick={() => handleTempPreviewLogin("/dashboard")}
            isLoading={loading}
          >
            Open Dashboard
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleTempPreviewLogin("/admin")}
            isLoading={loading}
          >
            Open Admin
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-forest/10 text-xs">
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
    <div className="min-h-screen bg-cream bg-editorial-dots flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Studio Brand Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between rounded-3xl bg-gradient-to-br from-forest via-[#142341] to-[#0B1528] p-10 text-white shadow-2xl border border-white/10 min-h-[540px] relative overflow-hidden">
          <div className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
          <div className="absolute -left-14 -bottom-14 h-56 w-56 rounded-full bg-terracotta/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 text-gold flex items-center justify-center font-serif font-extrabold">
                {brandConfig.logoMark}
              </span>
              <span className="font-serif text-2xl font-bold text-white">
                {brandConfig.logoText}
                <span className="text-gold">{brandConfig.logoMark}</span>
              </span>
            </Link>

            <div className="space-y-3 pt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/35 px-3 py-1 text-xs font-semibold text-gold">
                2026 Current Affairs Year-End Edition
              </span>
              <h2 className="font-serif text-3xl font-bold leading-tight text-white">
                Crisp 15–20 Min Lessons. Zero Fluff. Instant Revision.
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Sign in to pick up right where you stopped—your video timestamps, slide e-book pages, and private revision notes sync across your devices.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-white/90">
                <PlayCircle className="h-5 w-5 text-gold shrink-0" />
                <span>HD bite-sized video lessons with resume playback</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-white/90">
                <BookOpen className="h-5 w-5 text-terracotta shrink-0" />
                <span>Slide-style mobile e-book paired with every part</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-white/90">
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>Instant GST invoice &amp; 2-device protected access</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 flex items-center gap-4 border-t border-white/10 mt-8">
            <Mascot mood="happy" className="w-12 h-12 shrink-0" />
            <p className="text-xs text-white/70 leading-relaxed">
              Bought as a guest? Just enter the same email you used at Razorpay checkout—your course is already unlocked.
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <Suspense fallback={<div className="text-center text-sm text-muted">Loading login...</div>}>
            <LoginFormInner />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
