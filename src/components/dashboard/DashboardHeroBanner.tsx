"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  BookOpen,
  Clock,
  ArrowRight,
  Target,
  CheckCircle2,
  Crown,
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
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 shadow-2xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Greeting + Progress Ring */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {hasPurchased ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2.5 py-1 text-[11px] font-semibold">
                    <Crown className="h-3.5 w-3.5" /> Premium Member
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    1-Year Access
                    {expiresAt ? ` · Valid till ${new Date(expiresAt).toLocaleDateString("en-IN")}` : ""}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      trial.expired
                        ? "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                        : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {trial.expired
                      ? "3-Day Free Trial Ended"
                      : `Free Trial · ${trial.daysLeft} ${
                          trial.daysLeft === 1 ? "Day" : "Days"
                        } Left`}
                  </span>
                  <button
                    type="button"
                    onClick={onUnlockClick}
                    className="inline-flex items-center gap-1 rounded-md text-blue-700 dark:text-blue-400 hover:underline px-1.5 py-1 text-xs font-semibold cursor-pointer"
                  >
                    Upgrade to Premium — ₹{priceInr} →
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative h-[80px] w-[80px] shrink-0 hidden sm:flex items-center justify-center">
                <svg className="h-[80px] w-[80px] -rotate-90" viewBox="0 0 84 84">
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    className="text-zinc-100 dark:text-zinc-800"
                    strokeWidth="6"
                  />
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-sm font-bold text-zinc-900 dark:text-white leading-none">
                    {progressPct}%
                  </span>
                  <span className="text-[9px] uppercase tracking-wider mt-0.5 text-zinc-400">
                    Done
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
                  Welcome back, {firstName}
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-xl">
                  {hasPurchased
                    ? progressPct === 100
                      ? "You have completed every 2026 lesson. Keep your recall sharp with Micro-Topic Packs and Daily 5-MCQ drills."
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
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
              <Target className="h-3.5 w-3.5" /> Focus:
            </span>
            {EXAM_TARGETS.map((ex) => {
              const active = ex.id === examId;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExam(ex.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-900 dark:bg-blue-600 text-white"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
            <span className="text-[11px] text-zinc-400 ml-1">
              • ~{activeExam.daysDefault}d window
            </span>
          </div>
        </div>

        {/* Right Equal-Height "Up Next" Card */}
        <div className="lg:col-span-5 flex">
          <div className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 p-5 flex flex-col justify-between gap-4">
            {resumePart ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                    {progressPct === 100 ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Quick Rewatch
                      </>
                    ) : (
                      "Continue Lesson"
                    )}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {Math.max(1, Math.round(resumePart.durationSeconds / 60))}m
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      {resumePart.ebookPagesCount} slides
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-base leading-snug text-zinc-900 dark:text-white line-clamp-2">
                    {resumePart.title}
                  </p>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] text-zinc-500">
                      <span>Watch Progress</span>
                      <span>{resumeWatchedPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{ width: `${Math.max(6, resumeWatchedPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  {hasPurchased || (!trial.expired && resumePart.isFreePreview) ? (
                    <Link href={`/course/${resumePart.id}`} className="block">
                      <Button variant="primary" size="md" className="w-full">
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {resumeWatchedPct > 0 ? "Resume Lesson" : "Start Lesson"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={onUnlockClick}
                      className="w-full"
                    >
                      <Crown className="h-3.5 w-3.5" />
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
                <p className="font-semibold text-sm text-zinc-900 dark:text-white">
                  Start with a 10-Minute Micro-Topic Pack
                </p>
                <Link href="/packs">
                  <Button variant="primary" size="sm">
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
