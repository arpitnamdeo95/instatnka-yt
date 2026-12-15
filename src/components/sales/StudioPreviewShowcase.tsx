"use client";

import React, { useState } from "react";
import {
  PlayCircle,
  Radar,
  Star,
  Flame,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Lock,
} from "lucide-react";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type TabId = "player" | "radar" | "cram" | "daily";

const STUDIO_TABS: {
  id: TabId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "player",
    label: "HD Player + Slides",
    subtitle: "Video synced with mobile slide deck",
    icon: PlayCircle,
  },
  {
    id: "radar",
    label: "3D Mastery Radar",
    subtitle: "Spot strong & weak exam themes",
    icon: Radar,
  },
  {
    id: "cram",
    label: "Exam-Eve Cram Sheet",
    subtitle: "One-page starred facts vault",
    icon: Star,
  },
  {
    id: "daily",
    label: "Daily 5-MCQ Streak",
    subtitle: "60-second active recall drill",
    icon: Flame,
  },
];

export function StudioPreviewShowcase({
  onEnrollClick,
}: {
  onEnrollClick: () => void;
}) {
  const [tab, setTab] = useState<TabId>("player");

  return (
    <div className="rounded-[34px] bg-gradient-to-br from-[#0F172A] via-[#142620] to-[#1D3B32] p-6 sm:p-10 text-white shadow-[0_28px_70px_-20px_rgba(20, 38, 32,0.55)] border border-white/10 relative overflow-hidden">
      {/* Ambient glow inside dark showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#0F5C4C]/35 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#FCD34D]/20 blur-[90px]"
      />

      <div className="relative z-10 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <Badge className="bg-[#FCD34D] text-[#142620] border-none">
              <Sparkles className="h-3.5 w-3.5" /> Peek Inside Your Student Dashboard
            </Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              A Distraction-Free 3D Learning Studio Built for Exam Speed
            </h2>
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={onEnrollClick}
            className="bg-[#FCD34D] text-[#142620] hover:bg-white border-none shrink-0"
          >
            Unlock Full Studio <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Interactive Feature Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STUDIO_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-2xl p-3.5 text-left transition-all cursor-pointer border ${
                  active
                    ? "bg-white text-[#142620] border-white shadow-lg -translate-y-0.5"
                    : "bg-white/[0.07] text-white/85 border-white/10 hover:bg-white/[0.12]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-[#0F5C4C] text-white"
                        : "bg-white/10 text-[#FCD34D]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold truncate">{t.label}</p>
                    <p
                      className={`text-[11px] truncate ${
                        active ? "text-slate-500" : "text-white/60"
                      }`}
                    >
                      {t.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3D Interactive Studio Window Frame */}
        <Tilt3DCard
          maxTilt={4}
          className="rounded-[26px] bg-[#0E1217]/90 border border-white/15 shadow-2xl overflow-hidden"
        >
          {/* Fake Studio Window Header */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-white/[0.05] border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-[11px] font-mono text-white/60 hidden sm:inline">
                instantka.com/dashboard • Student Studio
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Synced Account
            </span>
          </div>

          {/* Dynamic Preview Body */}
          <div key={tab} className="p-5 sm:p-7 animate-fade-slide-up">
            {tab === "player" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#142620] to-[#0F5C4C]/80 border border-white/15 p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs text-white/80">
                    <span className="rounded-full bg-[#FCD34D] text-[#142620] px-2.5 py-0.5 font-bold text-[10px]">
                      HD 1080p • 1.25x Speed
                    </span>
                    <span className="font-mono">08:42 / 16:00</span>
                  </div>
                  <div className="py-6 flex flex-col items-center justify-center text-center gap-2">
                    <span className="h-14 w-14 rounded-full bg-white text-[#0F5C4C] flex items-center justify-center shadow-xl">
                      <PlayCircle className="h-8 w-8" />
                    </span>
                    <p className="font-bold text-base">
                      Part 1: 2026 Key Appointments &amp; National Awards
                    </p>
                    <p className="text-xs text-white/70">
                      Auto-resumes from your exact timestamp on mobile &amp; laptop
                    </p>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div className="h-full w-[55%] rounded-full bg-[#FCD34D]" />
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-white/[0.06] border border-white/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#FCD34D]">
                    <BookOpen className="h-4 w-4" /> Paired Slide E-Book (Slide 4 / 12)
                  </div>
                  <p className="text-sm font-bold text-white">
                    Constitutional Bodies &amp; New Appointments 2026
                  </p>
                  <ul className="space-y-2 text-xs text-white/80">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FCD34D] shrink-0 mt-0.5" />
                      <span>Bullet-only slides built for 3-minute mobile swipe revision</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FCD34D] shrink-0 mt-0.5" />
                      <span>Private revision notes saved directly below each slide</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FCD34D] shrink-0 mt-0.5" />
                      <span>Dynamic watermark &amp; 2-device protected access</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {tab === "radar" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FCD34D]">
                    Live Subject-Wise Mastery Telemetry
                  </p>
                  <h3 className="font-serif text-2xl font-bold">
                    Know Your Exact Exam Readiness at a Glance
                  </h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Every completed lesson and MCQ drill updates your interactive 3D Mastery Radar across Polity, Economy, Sci-Tech, Awards, and Global Summits — so you revise weak areas first.
                  </p>
                </div>
                <div className="md:col-span-5 space-y-2.5">
                  {[
                    { topic: "Polity & Constitution", pct: 94, color: "bg-[#FCD34D]" },
                    { topic: "Union Budget & RBI", pct: 86, color: "bg-sky-400" },
                    { topic: "ISRO & Space 2026", pct: 91, color: "bg-blue-400" },
                    { topic: "Awards & Sports", pct: 97, color: "bg-emerald-400" },
                  ].map((bar) => (
                    <div key={bar.topic} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-white/90">{bar.topic}</span>
                        <span className="font-mono text-[#FCD34D]">{bar.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${bar.color}`}
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "cram" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FCD34D]">
                      One-Click Starred Revision Vault
                    </p>
                    <h3 className="font-serif text-2xl font-bold mt-0.5">
                      Your Exam-Eve Cram Sheet
                    </h3>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-mono text-white/80">
                    Synced Across Mobile &amp; Desktop
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      tag: "Polity",
                      fact: "Article 324 — Election Commission (CEC + 2 ECs, 6 yrs or age 65).",
                    },
                    {
                      tag: "ISRO",
                      fact: "Aditya-L1 placed at Sun–Earth L1 (1.5M km) via PSLV-C57.",
                    },
                    {
                      tag: "Schemes",
                      fact: "PM Surya Ghar — up to 300 free units/month for 1 Cr homes.",
                    },
                  ].map((c) => (
                    <div
                      key={c.tag}
                      className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 space-y-2"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FCD34D]">
                        <Star className="h-3 w-3 fill-current" /> {c.tag}
                      </span>
                      <p className="text-xs text-white/85 leading-relaxed">{c.fact}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "daily" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-7 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 text-amber-300 px-3 py-1 text-xs font-bold">
                    <Flame className="h-3.5 w-3.5" /> 7-Day Revision Streak Active
                  </span>
                  <h3 className="font-serif text-2xl font-bold">
                    60-Second Daily 5-MCQ Check-In
                  </h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Even on busy days, knock out 5 ultra-crisp 2026 Current Affairs questions directly inside your dashboard to keep your recall sharp and streak alive.
                  </p>
                </div>
                <div className="md:col-span-5 rounded-2xl bg-white/[0.07] border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Today&apos;s Drill</span>
                    <span className="text-[#FCD34D]">5 / 5 Correct</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
                      <span
                        key={`${d}-${idx}`}
                        className={`h-8 flex-1 rounded-xl flex items-center justify-center text-xs font-bold ${
                          idx < 5
                            ? "bg-[#FCD34D] text-[#142620]"
                            : "bg-white/10 text-white/50"
                        }`}
                      >
                        {idx < 5 ? d : <Lock className="h-3 w-3" />}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
