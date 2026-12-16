"use client";

import React from "react";
import Link from "next/link";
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
  purchaseId?: string | null;
  onUnlockClick: () => void;
  onGoLessons?: () => void;
  onGoAccount?: () => void;
}

export function CourseIncludesCard({
  hasPurchased,
  totalParts,
  totalMinutes,
  totalSlides,
  priceInr,
  originalPriceInr,
  purchaseId,
  onUnlockClick,
  onGoLessons,
  onGoAccount,
}: CourseIncludesCardProps) {
  const perks: Array<{
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    detail: string;
    unlocked: boolean;
    href?: string;
    onClick?: () => void;
    actionLabel: string;
  }> = [
    {
      icon: Sparkles,
      title: "9:16 Mobile-First Micro E-Books",
      detail: "Swipeable 9:16 Kerala PSC & GK micro-topics with optional voice read-aloud.",
      unlocked: hasPurchased,
      href: "/packs",
      actionLabel: "Open Micro E-Books",
    },
    {
      icon: BookOpen,
      title: `Paired Slide E-Books (${totalSlides || 60}+ Slides)`,
      detail: "Swipe-friendly mobile revision decks designed for fast daily reading.",
      unlocked: hasPurchased,
      onClick: onGoLessons,
      href: onGoLessons ? undefined : "/course",
      actionLabel: "View Slides",
    },
    {
      icon: Flame,
      title: "Spaced Flashcards, Quizzes & Weak Analysis",
      detail: "Active-recall flashcards, topic MCQs, and Weak & Strong Areas diagnostics.",
      unlocked: hasPurchased,
      href: "/flashcards",
      actionLabel: "Practice Now",
    },
    {
      icon: FileText,
      title: "Daily 5-MCQ Drills & Exam-Eve Cram Sheet",
      detail: "Build daily revision streaks and star high-yield dates for last-night revision.",
      unlocked: hasPurchased,
      href: "/daily",
      actionLabel: "Start Drill",
    },
    {
      icon: Smartphone,
      title: "12-Month Access on 2 Devices",
      detail: "Switch seamlessly between your phone and laptop for 1 full year.",
      unlocked: hasPurchased,
      onClick: onGoAccount,
      href: onGoAccount ? undefined : "/account",
      actionLabel: "Manage Devices",
    },
    {
      icon: Award,
      title: "Official GST Tax Invoice & Free 2026 Updates",
      detail: "Instant 3D printable PDF invoice + every new 2026 update added free.",
      unlocked: hasPurchased,
      href: purchaseId ? `/api/invoice/${purchaseId}` : undefined,
      onClick: purchaseId ? undefined : onGoAccount,
      actionLabel: purchaseId ? "Download Invoice" : "View Account",
    },
  ];

  return (
    <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] shadow-sm p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold ${
              hasPurchased
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "bg-[#E6A63A] text-[#14382C]"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {hasPurchased ? "All Course Benefits Unlocked" : "What You Get After Buying"}
          </span>
          <h3 className="text-xl font-bold text-[#14382C] dark:text-white mt-2">
            {hasPurchased
              ? "Your Enrolled Course Entitlements"
              : "Everything Included in the 2026 Current Affairs Course"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {hasPurchased
              ? "Click any card below to jump straight into that feature."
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
          const cardBody = (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="h-9 w-9 rounded-xl bg-[#A54B22]/12 text-[#A54B22] flex items-center justify-center shrink-0">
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
              <p className="text-sm font-bold text-[#14382C] dark:text-white">{item.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A54B22] pt-1">
                {item.unlocked ? item.actionLabel : "Unlock Now"} <ArrowRight className="h-3 w-3" />
              </span>
            </>
          );

          const baseClass = `rounded-2xl border p-4 space-y-2 text-left transition-all block w-full ${
            item.unlocked
              ? "bg-[#F6F0E3] dark:bg-white/[0.04] border-emerald-500/20 hover:border-[#A54B22]/40 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
              : "bg-[#F8F9FB] dark:bg-white/[0.02] border-black/[0.06] dark:border-white/[0.07] hover:border-amber-400 cursor-pointer"
          }`;

          if (!item.unlocked) {
            return (
              <button key={item.title} type="button" onClick={onUnlockClick} className={baseClass}>
                {cardBody}
              </button>
            );
          }

          if (item.href) {
            return (
              <Link
                key={item.title}
                href={item.href}
                target={item.href.startsWith("/api/") ? "_blank" : undefined}
                className={baseClass}
              >
                {cardBody}
              </Link>
            );
          }

          return (
            <button key={item.title} type="button" onClick={item.onClick} className={baseClass}>
              {cardBody}
            </button>
          );
        })}
      </div>
    </div>
  );
}
