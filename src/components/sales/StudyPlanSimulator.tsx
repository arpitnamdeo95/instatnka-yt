"use client";

import React, { useState } from "react";
import {
  Sliders,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Target,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type ExamKey = "upsc" | "ssc" | "banking" | "defence";

const EXAM_PROFILES: Record<
  ExamKey,
  {
    name: string;
    badge: string;
    focusNote: string;
    weights: { label: string; pct: number; color: string }[];
  }
> = {
  upsc: {
    name: "UPSC & State PSC",
    badge: "Conceptual + Prelims Statements",
    focusNote:
      "Prioritizes Constitutional bodies, Parliamentary bills, ISRO/Environment tech, and International summits.",
    weights: [
      { label: "Polity, Bills & Governance", pct: 95, color: "bg-[#A54B22]" },
      { label: "ISRO, Environment & Sci-Tech", pct: 92, color: "bg-emerald-500" },
      { label: "Union Budget & Economy", pct: 89, color: "bg-violet-500" },
      { label: "Global Summits & Reports", pct: 86, color: "bg-amber-500" },
    ],
  },
  ssc: {
    name: "SSC CGL & CHSL",
    badge: "Direct Factual + Memory Hooks",
    focusNote:
      "Prioritizes National awards, Padma/Sports trophies, Constitutional appointments, GI tags, and Government schemes.",
    weights: [
      { label: "Awards, Books & Sports Cups", pct: 97, color: "bg-[#A54B22]" },
      { label: "Appointments & Static Links", pct: 93, color: "bg-emerald-500" },
      { label: "Central Schemes & Budget", pct: 88, color: "bg-violet-500" },
      { label: "Defence Exercises & Ranks", pct: 85, color: "bg-amber-500" },
    ],
  },
  banking: {
    name: "Banking, IBPS & RBI",
    badge: "Financial + Regulatory Precision",
    focusNote:
      "Prioritizes RBI Bi-Monthly MPC rates, Union Budget allocations, GDP forecasts, MoUs, and FinTech updates.",
    weights: [
      { label: "RBI Policy, Banking & FinTech", pct: 98, color: "bg-[#A54B22]" },
      { label: "Union Budget & Fiscal Targets", pct: 95, color: "bg-emerald-500" },
      { label: "Global Indices & GDP Outlooks", pct: 87, color: "bg-violet-500" },
      { label: "National Appointments & Summits", pct: 82, color: "bg-amber-500" },
    ],
  },
  defence: {
    name: "Defence CDS & Railways",
    badge: "Operations + Science & Honours",
    focusNote:
      "Prioritizes Joint military exercises, DRDO missiles/ships, ISRO launches, Gallantry honours, and Sporting events.",
    weights: [
      { label: "Joint Exercises & DRDO Tech", pct: 97, color: "bg-[#A54B22]" },
      { label: "ISRO Missions & Space Milestones", pct: 93, color: "bg-emerald-500" },
      { label: "Gallantry, Padma & Sports", pct: 90, color: "bg-violet-500" },
      { label: "Polity & National Schemes", pct: 84, color: "bg-amber-500" },
    ],
  },
};

const DAILY_PLANS = [
  { mins: 15, days: 12, videoMins: 10, slideMins: 3, quizMins: 2, pace: "1 Crisp Sprint / Day" },
  { mins: 30, days: 6, videoMins: 20, slideMins: 6, quizMins: 4, pace: "2 Crisp Sprints / Day" },
  { mins: 45, days: 4, videoMins: 30, slideMins: 10, quizMins: 5, pace: "Fast-Track Crash Mode" },
];

export function StudyPlanSimulator({
  onEnrollClick,
}: {
  onEnrollClick: () => void;
}) {
  const [exam, setExam] = useState<ExamKey>("upsc");
  const [planIdx, setPlanIdx] = useState(1); // default 30 mins -> 6 days

  const profile = EXAM_PROFILES[exam];
  const plan = DAILY_PLANS[planIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Configurator Controls */}
      <SpotlightCard
        maxTilt={3}
        className="lg:col-span-6 rounded-[32px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-8 shadow-sm"
      >
        <div className="h-full flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <Badge variant="violet">
              <Sliders className="h-3.5 w-3.5" /> Interactive Blueprint Engine
            </Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white leading-tight">
              Build Your Personal 2026 Revision Schedule
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select your target exam and daily study window to calculate how fast you can lock in all 12 months of 2026 Current Affairs.
            </p>
          </div>

          {/* Step 1: Select Exam */}
          <div className="space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-wider font-bold text-slate-400">
              1. Choose Your Target Exam
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(EXAM_PROFILES) as ExamKey[]).map((k) => {
                const item = EXAM_PROFILES[k];
                const active = exam === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setExam(k)}
                    className={`rounded-2xl p-3.5 text-left border transition-all cursor-pointer ${
                      active
                        ? "bg-[#14382C] dark:bg-[#A54B22] text-white border-transparent shadow-md -translate-y-0.5"
                        : "bg-[#ECE4D0] dark:bg-white/[0.04] text-[#181A1F] dark:text-slate-200 border-black/[0.05] dark:border-white/[0.08] hover:border-[#A54B22]"
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-bold">{item.name}</p>
                    <p
                      className={`text-[11px] mt-0.5 truncate ${
                        active ? "text-[#E6A63A]" : "text-slate-500"
                      }`}
                    >
                      {item.badge}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Daily Time */}
          <div className="space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-wider font-bold text-slate-400">
              2. Daily Time You Can Spare
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {DAILY_PLANS.map((p, i) => {
                const active = planIdx === i;
                return (
                  <button
                    key={p.mins}
                    type="button"
                    onClick={() => setPlanIdx(i)}
                    className={`rounded-2xl py-3 px-2 text-center border transition-all cursor-pointer ${
                      active
                        ? "bg-[#E6A63A] text-[#14382C] border-[#14382C]/15 shadow-sm font-bold scale-[1.02]"
                        : "bg-[#ECE4D0] dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-black/[0.05] dark:border-white/[0.08] font-semibold hover:border-[#A54B22]"
                    }`}
                  >
                    <span className="block font-serif text-xl font-bold">{p.mins}m</span>
                    <span className="text-[10px] uppercase tracking-wider opacity-80">
                      per day
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Right Dynamic Computed Result Output */}
      <SpotlightCard
        maxTilt={4}
        spotlightColor="rgba(201, 242, 105, 0.18)"
        className="lg:col-span-6 rounded-[32px] bg-gradient-to-br from-[#14382C] via-[#192875] to-[#0F172A] text-white p-6 sm:p-8 shadow-[0_24px_60px_-18px_rgba(20, 56, 44,0.5)] border border-white/15"
      >
        <div className="h-full flex flex-col justify-between gap-6">
          {/* Dynamic Result Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#E6A63A] font-bold">
                <Target className="h-3.5 w-3.5" /> {profile.name} Blueprint
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
                100% Syllabus in{" "}
                <span className="text-[#E6A63A] underline decoration-wavy decoration-[#E6A63A]/50 underline-offset-4">
                  {plan.days} Days
                </span>
              </h3>
              <p className="text-xs text-white/75 mt-1">{plan.pace} + 1 Exam-Eve Cram Day</p>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
              <Clock className="h-4 w-4 text-[#E6A63A] mx-auto mb-1" />
              <p className="font-mono text-sm font-bold">{plan.mins}m / day</p>
            </div>
          </div>

          {/* Daily Micro-Split */}
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-white/65">
              Your Daily {plan.mins}-Minute Micro-Split
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3">
                <p className="font-mono text-lg font-bold text-[#E6A63A]">{plan.videoMins}m</p>
                <p className="text-[11px] text-white/80">Crisp HD Video</p>
              </div>
              <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3">
                <p className="font-mono text-lg font-bold text-sky-300">{plan.slideMins}m</p>
                <p className="text-[11px] text-white/80">Slide E-Book Swipe</p>
              </div>
              <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3">
                <p className="font-mono text-lg font-bold text-emerald-300">{plan.quizMins}m</p>
                <p className="text-[11px] text-white/80">5-MCQ Recall Lock</p>
              </div>
            </div>
          </div>

          {/* Exam-Specific Priority Meters */}
          <div className="space-y-2.5">
            <p className="text-xs text-white/80 leading-relaxed flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-[#E6A63A] shrink-0 mt-0.5" />
              <span>{profile.focusNote}</span>
            </p>
            <div className="space-y-2 pt-1">
              {profile.weights.map((w) => (
                <div key={w.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-white/90">{w.label}</span>
                    <span className="font-mono text-[#E6A63A]">{w.pct}% Priority</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${w.color} transition-all duration-700 ease-out`}
                      style={{ width: `${w.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-white/75">
              <CheckCircle2 className="h-4 w-4 text-[#E6A63A]" /> Instant activation after checkout
            </span>
            <Button
              variant="secondary"
              size="md"
              onClick={onEnrollClick}
              className="bg-[#E6A63A] text-[#14382C] hover:bg-white border-none"
            >
              Start My {plan.days}-Day Plan <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
