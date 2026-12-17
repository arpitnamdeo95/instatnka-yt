"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Crown,
  Layers,
  LogIn,
  Sparkles,
  TrendingUp,
  UserCheck,
  Volume2,
} from "lucide-react";
import { microgkConfig } from "@/config/microgk";

interface MicroGkMobileLandingProps {
  courseTitle: string;
  priceInr: number;
  originalPriceInr: number;
  onUnlockClick: () => void;
}

export function MicroGkMobileLanding({
  courseTitle,
  priceInr,
  originalPriceInr,
  onUnlockClick,
}: MicroGkMobileLandingProps) {
  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex flex-col"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      {/* Clean Mobile Brand Header (No Guest Mode bar on /) */}
      <header className="sticky top-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-lg border-b border-[#14382C]/10">
        <div className="h-14 px-4 flex items-center justify-between gap-3 max-w-[480px] mx-auto w-full">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[#14382C]"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            {microgkConfig.brandPrefix}
            <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
          </Link>

          <Link
            href="/login"
            className="min-h-[40px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
          >
            <LogIn className="h-3.5 w-3.5 text-[#E6A63A]" /> Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 pt-5 pb-12 space-y-5">
        {/* Editorial Welcome Hero */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#14382C] via-[#1B4A3A] to-[#0E271E] text-[#F6F0E3] p-5 space-y-4 shadow-[0_18px_40px_-18px_rgba(20,56,44,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#E6A63A]/20 blur-2xl"
          />

          <div className="relative space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6A63A] text-[#14382C] px-3 py-1 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Kerala PSC · 2026 Current Affairs
            </span>
            <h1
              className="text-2xl font-bold leading-snug"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              {courseTitle}
            </h1>
            <p className="text-sm text-[#F6F0E3]/85 leading-relaxed">
              Modern 9:16 mobile E-Books, Indian Neural voice narration, spaced flashcards, quizzes,
              and strong &amp; weak area analysis — built for focused mobile study.
            </p>
          </div>

          <div className="relative space-y-2.5 pt-1">
            <Link
              href="/login"
              className="w-full min-h-[50px] rounded-2xl bg-[#F6F0E3] hover:bg-white text-[#14382C] text-base font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
            >
              <LogIn className="h-4 w-4 text-[#A54B22]" />
              Sign In / Create Account
            </Link>

            <Link
              href="/login?mode=guest"
              className="w-full min-h-[48px] rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <UserCheck className="h-4 w-4 text-[#E6A63A]" />
              Explore in Guest Mode
            </Link>
          </div>
        </section>

        {/* Quick Free Sample Entry */}
        <Link
          href={`/try/${microgkConfig.defaultModuleSlug}`}
          className="block rounded-2xl bg-[#ECE4D0] border border-[#14382C]/12 p-4 active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#A54B22]">
                Free Sample · No Login
              </span>
              <p
                className="text-base font-bold text-[#14382C] leading-snug"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Try 3 Kerala PSC Questions Now
              </p>
              <p className="text-xs text-[#14382C]/70">
                Instant answer facts, Don&apos;t confuse notes &amp; recall check
              </p>
            </div>
            <span className="h-10 w-10 rounded-xl bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        {/* What's Inside microGK (4 crisp cards) */}
        <section className="space-y-2.5">
          <h2
            className="text-lg font-bold text-[#14382C]"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Everything You Need to Revise
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                icon: BookOpen,
                title: "9:16 Micro E-Books",
                desc: "Swipe clean mobile pages with highlighted exam facts",
              },
              {
                icon: Volume2,
                title: "Hands-Free Listen",
                desc: "Indian neural voice narration with speed & auto-next",
              },
              {
                icon: Layers,
                title: "Smart Flashcards",
                desc: "5-box spaced repetition with memory hooks",
              },
              {
                icon: TrendingUp,
                title: "Weak & Strong",
                desc: "Instant diagnostics + 3 & 7-day revision schedule",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-white border border-[#14382C]/10 p-3.5 space-y-2 shadow-xs"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#ECE4D0] text-[#A54B22] flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="text-sm font-bold text-[#14382C] leading-snug">{feat.title}</p>
                  <p className="text-xs text-[#14382C]/70 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Admin Course Pricing Card */}
        <section className="rounded-3xl bg-white border border-[#A54B22]/30 p-5 space-y-4 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#A54B22]">
                Annual Full Access
              </span>
              <h2
                className="text-xl font-bold text-[#14382C] mt-0.5"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Unlock Full Course
              </h2>
            </div>
            <div className="text-right shrink-0">
              <p className="text-2xl font-black text-[#14382C] leading-none">₹{priceInr}</p>
              {originalPriceInr > priceInr && (
                <p className="text-xs line-through text-[#14382C]/45 mt-0.5">
                  ₹{originalPriceInr}
                </p>
              )}
              <p className="text-[10px] font-semibold text-[#A54B22]">1 full year</p>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs text-[#14382C]/85">
            {[
              "All 9:16 Micro-Topic Packs (first 2 free to try)",
              "All Video Classes & In-Browser Slide E-Books",
              "Full Mock Tests, 3D Flashcards & Word Rain Arcade",
              "Strong & Weak Analysis + 3 & 7-Day Revision",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <Check className="h-4 w-4 text-[#14382C] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onUnlockClick}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#A54B22] to-[#CC703E] text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Crown className="h-4 w-4 text-[#E6A63A] fill-current" />
            Unlock Full Access — ₹{priceInr}/year
          </button>
        </section>

        {/* Clean Legal Footer */}
        <footer className="pt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#14382C]/65">
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/refund" className="hover:underline">
            Refund Policy
          </Link>
          <Link href="/contact" className="hover:underline">
            Contact
          </Link>
        </footer>
      </main>
    </div>
  );
}
