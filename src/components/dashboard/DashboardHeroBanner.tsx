"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Sparkles,
  BookOpen,
  Clock,
  ArrowRight,
  Target,
  Zap,
  CheckCircle2,
  Crown,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const EXAM_TARGETS = [
  { id: "upsc", label: "UPSC CSE", daysDefault: 142 },
  { id: "ssc", label: "SSC CGL", daysDefault: 68 },
  { id: "banking", label: "IBPS / RBI", daysDefault: 54 },
  { id: "psc", label: "State PSC", daysDefault: 95 },
];

export interface TrialStatus {
  active: boolean;
  expired: boolean;
  daysLeft: number;
  hoursLeft: number;
  endsAt: string | null;
}

interface DashboardHeroBannerProps {
  firstName: string;
  hasPurchased: boolean;
  trial: TrialStatus;
  expiresAt?: string | null;
  progressPct: number;
  completedCount: number;
  totalParts: number;
  priceInr: number;
  originalPriceInr: number;
  resumePart: {
    id: string;
    title: string;
    durationSeconds: number;
    ebookPagesCount: number;
    isFreePreview?: boolean;
  } | null;
  resumeWatchedPct: number;
  onUnlockClick: () => void;
}

export function DashboardHeroBanner({
  firstName,
  hasPurchased,
  trial,
  expiresAt,
  progressPct,
  completedCount,
  totalParts,
  priceInr,
  originalPriceInr,
  resumePart,
  resumeWatchedPct,
  onUnlockClick,
}: DashboardHeroBannerProps) {
  const [examId, setExamId] = useState("upsc");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("instantka_dash_exam_target");
        if (saved && EXAM_TARGETS.some((e) => e.id === saved)) {
          setExamId(saved);
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const selectExam = (id: string) => {
    setExamId(id);
    try {
      localStorage.setItem("instantka_dash_exam_target", id);
    } catch {
      // ignore
    }
  };

  const activeExam = EXAM_TARGETS.find((e) => e.id === examId) ?? EXAM_TARGETS[0];
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div
      className={`rounded-2xl p-6 sm:p-7 text-white bg-[#142620] ${
        hasPurchased
          ? "border-2 border-amber-400/50 shadow-sm"
          : "border border-emerald-950/30 shadow-xs"
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Greeting + Progress Ring */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {hasPurchased ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 text-[#142620] px-3 py-1 text-[11px] font-extrabold">
                    <Crown className="h-3.5 w-3.5 fill-current" /> PREMIUM MEMBER
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-amber-300/30 px-3 py-1 text-[11px] font-semibold text-amber-200">
                    Full 1-Year Access
                    {expiresAt ? ` • Till ${new Date(expiresAt).toLocaleDateString("en-IN")}` : ""}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-extrabold ${
                      trial.expired
                        ? "bg-rose-600 text-white"
                        : "bg-amber-300 text-[#142620]"
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5" />
                    {trial.expired
                      ? "3-Day Free Trial Ended"
                      : `3-Day Free Trial • ${trial.daysLeft} ${
                          trial.daysLeft === 1 ? "Day" : "Days"
                        } Left`}
                  </span>
                  <button
                    type="button"
                    onClick={onUnlockClick}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white text-white hover:text-[#142620] px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5 text-amber-300" /> Upgrade — ₹{priceInr}
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative h-[84px] w-[84px] shrink-0 hidden sm:flex items-center justify-center">
                <svg className="h-[84px] w-[84px] -rotate-90" viewBox="0 0 88 88">
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="6.5"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-sm font-bold text-white leading-none">
                    {progressPct}%
                  </span>
                  <span className="text-[9px] uppercase tracking-wider mt-0.5 text-amber-300">
                    Done
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight leading-tight flex flex-wrap items-center gap-2">
                  <span>Welcome back, {firstName}</span>
                  {hasPurchased && (
                    <Sparkles className="h-5 w-5 text-amber-300 inline shrink-0" />
                  )}
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed max-w-xl">
                  {hasPurchased
                    ? progressPct === 100
                      ? "You have completed every 2026 lesson! Keep your recall sharp with Micro-Topic Packs and Daily 5-MCQ drills."
                      : `Your Premium Pass is active. You have completed ${completedCount} of ${totalParts} lessons.`
                    : trial.expired
                    ? "Your 3-day free trial has ended. Upgrade once to unlock all Micro-Topic Packs, HD lessons, and Slide E-Books."
                    : `Explore your Micro-Topic Packs and free preview lessons (${trial.daysLeft} ${
                        trial.daysLeft === 1 ? "day" : "days"
                      } left on free trial).`}
                </p>
              </div>
            </div>
          </div>

          {/* Target Exam Focus Bar */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-100/70 mr-1">
              <Target className="h-3.5 w-3.5 text-amber-300" /> Focus:
            </span>
            {EXAM_TARGETS.map((ex) => {
              const active = ex.id === examId;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExam(ex.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-amber-300 text-[#142620]"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
            <span className="text-[11px] text-amber-200/90 ml-1">
              • ~{activeExam.daysDefault}d prep window
            </span>
          </div>
        </div>

        {/* Right Equal-Height "Up Next" Card */}
        <div className="lg:col-span-5 flex">
          <div className="w-full rounded-xl bg-white/[0.08] border border-white/15 p-5 flex flex-col justify-between gap-4">
            {resumePart ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {progressPct === 100 ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Quick Rewatch
                      </>
                    ) : (
                      <>
                        <Zap className="h-3 w-3" /> Continue Lesson
                      </>
                    )}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-emerald-100/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-amber-300" />
                      {Math.max(1, Math.round(resumePart.durationSeconds / 60))}m
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-amber-300" />
                      {resumePart.ebookPagesCount} slides
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-bold text-base sm:text-lg leading-snug text-white line-clamp-2">
                    {resumePart.title}
                  </p>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] text-emerald-100/75">
                      <span>Watch Progress</span>
                      <span>{resumeWatchedPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${Math.max(6, resumeWatchedPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  {hasPurchased || (!trial.expired && resumePart.isFreePreview) ? (
                    <Link href={`/course/${resumePart.id}`} className="block">
                      <Button
                        variant="secondary"
                        size="md"
                        className="w-full bg-amber-300 hover:bg-amber-200 text-[#142620] border-none font-bold"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        {resumeWatchedPct > 0 ? "Resume Lesson" : "Start Lesson"}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={onUnlockClick}
                      className="w-full bg-amber-300 hover:bg-amber-200 text-[#142620] border-none font-bold"
                    >
                      <Crown className="h-4 w-4" />
                      Buy Premium — ₹{priceInr}
                      {originalPriceInr > priceInr && (
                        <span className="line-through text-xs opacity-70 ml-1">
                          ₹{originalPriceInr}
                        </span>
                      )}
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <div className="my-auto text-center py-4 space-y-3">
                <p className="font-bold text-base">Start with a 10-Minute Micro-Topic Pack</p>
                <Link href="/packs">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-amber-300 text-[#142620] border-none font-bold"
                  >
                    Open Micro-Packs <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
