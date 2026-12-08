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
} from "lucide-react";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { MagneticWrap } from "@/components/ui/MagneticWrap";
import { Button } from "@/components/ui/Button";

const EXAM_TARGETS = [
  { id: "upsc", label: "UPSC CSE", daysDefault: 142 },
  { id: "ssc", label: "SSC CGL", daysDefault: 68 },
  { id: "banking", label: "IBPS / RBI", daysDefault: 54 },
  { id: "psc", label: "State PSC", daysDefault: 95 },
];

interface DashboardHeroBannerProps {
  firstName: string;
  hasPurchased: boolean;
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
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div className="relative rounded-[32px] bg-gradient-to-br from-[#0D1333] via-[#141B5E] to-[#1E3A8A] text-white p-6 sm:p-8 shadow-[0_24px_60px_-18px_rgba(20,27,94,0.48)] border border-white/15 overflow-hidden">
      {/* Ambient Animated Studio Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#2563EB]/40 blur-[90px] animate-orb-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#C9F269]/20 blur-[90px] animate-orb-reverse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-10 h-56 w-56 rounded-full border border-dashed border-white/10 animate-spin-slow"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Greeting + Circular Mastery Ring */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-0.5 text-[11px] font-bold">
              <Sparkles className="h-3 w-3" />
              {hasPurchased ? "Enrolled Student Studio" : "Free Preview Workspace"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-0.5 text-[11px] font-mono text-white/85">
              2026 Year-End Edition
            </span>
          </div>

          <div className="flex items-center gap-5">
            {/* Glowing SVG Progress Ring */}
            <div className="relative h-22 w-22 shrink-0 hidden sm:flex items-center justify-center">
              <svg className="h-22 w-22 -rotate-90" viewBox="0 0 92 92">
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="7"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="#C9F269"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-base font-bold text-white leading-none">
                  {progressPct}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[#C9F269] mt-0.5">
                  Done
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Welcome back, {firstName}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                {progressPct === 100
                  ? "Incredible work — you've mastered every 2026 lesson! Keep your recall razor-sharp with Daily 5-MCQ drills and your Cram Sheet."
                  : `You've completed ${completedCount} of ${totalParts} crisp video sprints. One 15-minute session today moves your mastery forward.`}
              </p>
            </div>
          </div>

          {/* Interactive Target Exam Focus Bar */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-white/65 mr-1">
              <Target className="h-3.5 w-3.5 text-[#C9F269]" /> Exam Focus:
            </span>
            {EXAM_TARGETS.map((ex) => {
              const active = ex.id === examId;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExam(ex.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#141B5E] shadow-sm"
                      : "bg-white/10 text-white/75 hover:bg-white/20"
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
            <span className="text-[11px] font-mono text-[#C9F269] ml-1">
              • ~{activeExam.daysDefault}d revision window
            </span>
          </div>
        </div>

        {/* Right 3D Levitating "Up Next Sprint" Card */}
        <div className="lg:col-span-5">
          <Tilt3DCard
            maxTilt={7}
            className="rounded-[24px] bg-white/[0.1] backdrop-blur-md border border-white/20 p-5 space-y-4 shadow-2xl"
          >
            {resumePart ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269]/20 text-[#C9F269] border border-[#C9F269]/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {progressPct === 100 ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Quick Rewatch
                      </>
                    ) : (
                      <>
                        <Zap className="h-3 w-3" /> Up Next in Your Sprint
                      </>
                    )}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-white/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#C9F269]" />
                      {Math.max(1, Math.round(resumePart.durationSeconds / 60))}m
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-[#C9F269]" />
                      {resumePart.ebookPagesCount} slides
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-bold text-base sm:text-lg leading-snug text-white line-clamp-2">
                    {resumePart.title}
                  </p>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] text-white/70 font-mono">
                      <span>Lesson Watch Progress</span>
                      <span>{resumeWatchedPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#C9F269] transition-all duration-500"
                        style={{ width: `${Math.max(6, resumeWatchedPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {hasPurchased || resumePart.isFreePreview ? (
                    <MagneticWrap strength={0.18} className="flex-1">
                      <Link href={`/course/${resumePart.id}`} className="block">
                        <Button
                          variant="secondary"
                          size="md"
                          className="w-full bg-[#C9F269] text-[#141B5E] hover:bg-white border-none font-bold"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          {resumeWatchedPct > 0 ? "Resume Lesson" : "Start Lesson"}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </MagneticWrap>
                  ) : (
                    <MagneticWrap strength={0.18} className="flex-1">
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={onUnlockClick}
                        className="w-full bg-[#C9F269] text-[#141B5E] hover:bg-white border-none font-bold"
                      >
                        Unlock Full Course — ₹{priceInr}
                        {originalPriceInr > priceInr && (
                          <span className="line-through text-xs opacity-70 ml-1">
                            ₹{originalPriceInr}
                          </span>
                        )}
                      </Button>
                    </MagneticWrap>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-4 space-y-2">
                <p className="font-bold text-base">Ready to Start Your 2026 Revision</p>
                <Link href="/course">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-[#C9F269] text-[#141B5E] border-none"
                  >
                    Open Course Player <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            )}
          </Tilt3DCard>
        </div>
      </div>
    </div>
  );
}
