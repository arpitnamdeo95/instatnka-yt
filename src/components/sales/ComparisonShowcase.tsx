"use client";

import React, { useState } from "react";
import { XCircle, CheckCircle2, Clock, Zap, Brain, Sparkles } from "lucide-react";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { Badge } from "@/components/ui/Card";

type MetricKey = "time" | "revision" | "recall";

const METRIC_VIEWS: Record<
  MetricKey,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    oldLabel: string;
    oldValue: string;
    oldPct: number;
    newLabel: string;
    newValue: string;
    newPct: number;
    headline: string;
  }
> = {
  time: {
    label: "Daily Study Time",
    icon: Clock,
    oldLabel: "YouTube 3-Hour Marathon + Searching PDFs",
    oldValue: "180+ mins / day",
    oldPct: 92,
    newLabel: "InstantKA Crisp Lesson + Paired Slide E-Book",
    newValue: "18 mins / day",
    newPct: 22,
    headline: "Finish a full Current Affairs module in 1/10th the time.",
  },
  revision: {
    label: "Exam-Eve Revision",
    icon: Zap,
    oldLabel: "Scrolling 400-Page Scattered Telegram PDFs",
    oldValue: "6+ hours panic",
    oldPct: 88,
    newLabel: "One-Page Starred Cram Sheet + Swipe Slides",
    newValue: "15 mins calm",
    newPct: 18,
    headline: "Revise an entire year of dates, schemes & awards on exam eve.",
  },
  recall: {
    label: "Exam Hall Recall",
    icon: Brain,
    oldLabel: "Passive Watching Without Active Spaced Recall",
    oldValue: "~32% retained",
    oldPct: 32,
    newLabel: "Video + Visual Slides + Daily 5-MCQ + Memory Hooks",
    newValue: "90%+ retained",
    newPct: 94,
    headline: "Active visual recall locks facts straight into long-term memory.",
  },
};

export function ComparisonShowcase() {
  const [active, setActive] = useState<MetricKey>("time");
  const current = METRIC_VIEWS[active];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Badge variant="violet">Why Toppers Switch</Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white mt-2">
            Stop Drowning in 3-Hour Marathons &amp; 400-Page PDFs
          </h2>
        </div>

        {/* Interactive Metric Pill Switcher */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-white dark:bg-[#142620] p-1.5 border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
          {(Object.keys(METRIC_VIEWS) as MetricKey[]).map((key) => {
            const item = METRIC_VIEWS[key];
            const Icon = item.icon;
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#14382C] dark:bg-[#A54B22] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-[#ECE4D0] dark:hover:bg-white/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Animated Comparison Meter Card */}
      <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm sm:text-base font-bold text-[#14382C] dark:text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#A54B22]" />
            {current.headline}
          </p>
          <span className="rounded-full bg-[#E6A63A]/40 dark:bg-[#E6A63A]/15 text-[#14382C] dark:text-[#E6A63A] px-3 py-1 text-[11px] font-bold">
            Interactive Benchmark
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional Way */}
          <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-500/20 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <XCircle className="h-4 w-4" /> Traditional Way
              </span>
              <span className="font-mono text-sm font-bold text-rose-700 dark:text-rose-300">
                {current.oldValue}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{current.oldLabel}</p>
            <div className="h-3 rounded-full bg-rose-200/60 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-700 ease-out"
                style={{ width: `${current.oldPct}%` }}
              />
            </div>
          </div>

          {/* InstantKA Way */}
          <div className="rounded-2xl bg-[#ECE4D0]/80 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-500/30 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A54B22] dark:text-[#E6A63A]">
                <CheckCircle2 className="h-4 w-4" /> InstantKA Method
              </span>
              <span className="font-mono text-sm font-bold text-[#14382C] dark:text-[#E6A63A]">
                {current.newValue}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300">{current.newLabel}</p>
            <div className="h-3 rounded-full bg-blue-200/60 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A54B22] to-[#E6A63A] transition-all duration-700 ease-out"
                style={{ width: `${current.newPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-side 3D Contrast Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Tilt3DCard
          maxTilt={4}
          className="rounded-[26px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-7 space-y-4 shadow-xs"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
            Without InstantKA
          </p>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
            {[
              "3-hour rambling lectures full of irrelevant news & filler talk",
              "15 different Telegram PDFs with no revision order or bookmarks",
              "Zero mobile-friendly slides — pinching & zooming tiny text",
              "Forgetting dates, articles & awards 1 week before the exam",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Tilt3DCard>

        <Tilt3DCard
          maxTilt={5}
          className="rounded-[26px] bg-gradient-to-br from-[#14382C] via-[#1B2B7C] to-[#A54B22] text-white p-6 sm:p-7 space-y-4 shadow-[0_20px_48px_-16px_rgba(20, 56, 44,0.45)] border border-white/15"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-[#E6A63A]">
            With InstantKA Studio
          </p>
          <ul className="space-y-3 text-sm text-white/90">
            {[
              "Laser-focused 15–20 min HD video parts with exact exam focus",
              "Paired swipeable Slide E-Book right below every lesson player",
              "Daily 5-MCQ streak, 3D Mastery Radar & Exam-Eve Cram Sheet",
              "1-year protected access on mobile + laptop with instant GST invoice",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#E6A63A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Tilt3DCard>
      </div>
    </div>
  );
}
