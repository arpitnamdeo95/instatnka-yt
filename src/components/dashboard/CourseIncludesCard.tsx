"use client";

import React from "react";
import {
  PlayCircle,
  BookOpen,
  FileText,
  Smartphone,
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CourseIncludesCardProps {
  hasPurchased: boolean;
  totalParts: number;
  totalMinutes: number;
  totalSlides: number;
  priceInr: number;
  originalPriceInr: number;
  onUnlockClick: () => void;
}

export function CourseIncludesCard({
  hasPurchased,
  totalParts,
  totalMinutes,
  totalSlides,
  priceInr,
  originalPriceInr,
  onUnlockClick,
}: CourseIncludesCardProps) {
  const perks = [
    {
      icon: PlayCircle,
      title: `${totalParts} Focused HD Video Lessons`,
      detail: `${totalMinutes} mins of crisp 15–20 min classes with auto-resume playback.`,
      unlocked: hasPurchased,
    },
    {
      icon: BookOpen,
      title: `Paired Slide E-Books (${totalSlides || 60}+ Slides)`,
      detail: "Swipe-friendly mobile revision decks right beneath every video part.",
      unlocked: hasPurchased,
    },
    {
      icon: Flame,
      title: "Word Rain Arcade & 3D Flashcards",
      detail: "Premium-only 60s revision game & spaced-repetition flashcards for instant recall.",
      unlocked: hasPurchased,
    },
    {
      icon: FileText,
      title: "Daily 5-MCQ Drills & Exam-Eve Cram Sheet",
      detail: "Build daily revision streaks and star high-yield dates for last-night revision.",
      unlocked: hasPurchased,
    },
    {
      icon: Smartphone,
      title: "12-Month Access on 2 Devices",
      detail: "Switch seamlessly between your phone and laptop for 1 full year.",
      unlocked: hasPurchased,
    },
    {
      icon: Award,
      title: "Official GST Tax Invoice & Free 2026 Updates",
      detail: "Instant 3D printable PDF invoice + every new 2026 lesson added free.",
      unlocked: hasPurchased,
    },
  ];

  return (
    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold ${
              hasPurchased
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "bg-[#C9F269] text-[#141B5E]"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {hasPurchased ? "All Course Benefits Unlocked" : "What You Get After Buying"}
          </span>
          <h3 className="text-xl font-bold text-[#141B5E] dark:text-white mt-2">
            {hasPurchased
              ? "Your Enrolled Course Entitlements"
              : "Everything Included in the 2026 Current Affairs Course"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {hasPurchased
              ? "Every video lesson, slide deck, tool, and 2026 update below is active on your account."
              : "Enroll once to unlock all locked videos, slide e-books, 2-device access, and GST invoice immediately."}
          </p>
        </div>

        {!hasPurchased && (
          <Button variant="primary" size="md" onClick={onUnlockClick}>
            Unlock Full Course — ₹{priceInr}
            {originalPriceInr > priceInr && (
              <span className="line-through text-xs opacity-75 ml-1">₹{originalPriceInr}</span>
            )}
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {perks.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`rounded-2xl border p-4 space-y-2 transition-all ${
                item.unlocked
                  ? "bg-[#F8FAFC] dark:bg-white/[0.04] border-emerald-500/20"
                  : "bg-[#F8F9FB] dark:bg-white/[0.02] border-black/[0.06] dark:border-white/[0.07]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="h-9 w-9 rounded-xl bg-blue-600/10 text-[#2563EB] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </span>
                {item.unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-[10px] font-bold">
                    <Lock className="h-3 w-3" /> Unlocks on Buy
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-[#141B5E] dark:text-white">{item.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
