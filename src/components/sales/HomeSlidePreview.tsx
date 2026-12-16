"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Moon,
  Smartphone,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";

const PREVIEW_SLIDES = [
  {
    id: "s1",
    page: 1,
    chapter: "Part 1 • Polity & Bodies",
    title: "Election Commission (Article 324)",
    bullets: [
      "Constitutional body under Part XV (Articles 324–329).",
      "CEC + 2 Election Commissioners appointed by President.",
      "Tenure: 6 years or up to age 65 (whichever is earlier).",
    ],
    hook: "3-2-4 = 3 Commissioners • 24×7 Fair Polls.",
  },
  {
    id: "s2",
    page: 2,
    chapter: "Part 2 • Union Budget 2026",
    title: "PM Surya Ghar: Muft Bijli",
    bullets: [
      "Targets 1 Crore households with rooftop solar panels.",
      "Provides up to 300 units of free electricity every month.",
      "Direct DBT subsidy transferred straight to bank account.",
    ],
    hook: "Surya (Sun) → 300 Free Units / Month.",
  },
  {
    id: "s3",
    page: 3,
    chapter: "Part 3 • ISRO & Space",
    title: "Aditya-L1 Solar Observatory",
    bullets: [
      "Launched aboard PSLV-C57 to Sun–Earth Lagrange Point L1.",
      "Stationed ~1.5 million km away for 24×7 eclipse-free Sun view.",
      "7 payloads studying solar corona & space-weather storms.",
    ],
    hook: "Aditya = Sun • L1 = First Lagrange Parking Spot.",
  },
  {
    id: "s4",
    page: 4,
    chapter: "Part 4 • Sports & Trophies",
    title: "Thomas Cup vs Uber Cup",
    bullets: [
      "BWF World Team Badminton Championships held biennially.",
      "Thomas Cup = Men's World Team Badminton Trophy.",
      "Uber Cup = Women's World Team Badminton Trophy.",
    ],
    hook: "T for Thomas (Men) • U for Uber (Women).",
  },
];

export function HomeSlidePreview() {
  const [idx, setIdx] = useState(0);
  const [oledMode, setOledMode] = useState(false);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({ s1: true });
  const [justStarred, setJustStarred] = useState(false);

  const slide = PREVIEW_SLIDES[idx];
  const isStarred = Boolean(starredIds[slide.id]);
  const starredTotal = Object.values(starredIds).filter(Boolean).length;

  const toggleStar = () => {
    const nextState = !isStarred;
    setStarredIds((prev) => ({ ...prev, [slide.id]: nextState }));
    if (nextState) {
      setJustStarred(true);
      setTimeout(() => setJustStarred(false), 1600);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Left Explainer + Live Interactive Controls */}
      <div className="lg:col-span-5 space-y-5">
        <Badge variant="amber">
          <Smartphone className="h-3.5 w-3.5" /> Interactive 3D Mobile Simulator
        </Badge>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white leading-tight">
          Swipe Crisp Mobile Slides—Never Pinch-Zoom a 200-Page PDF Again
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Test the live phone screen on the right: flip through slides, switch between{" "}
          <strong className="text-[#14382C] dark:text-white">Day Paper</strong> and{" "}
          <strong className="text-[#14382C] dark:text-white">Night OLED</strong> reading modes, and tap{" "}
          <strong className="text-[#A54B22] dark:text-[#E6A63A]">★ Star</strong> to beam any tricky slide straight to your Exam-Eve Cram Sheet.
        </p>

        {/* Live Cram Sheet Sync Counter Pill */}
        <div className="rounded-2xl bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/10 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#14382C] dark:text-white">
              <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
              Exam-Eve Cram Sheet Vault
            </span>
            <span className="rounded-full bg-[#A54B22]/10 text-[#A54B22] dark:text-[#E6A63A] px-2.5 py-0.5 font-mono text-xs font-bold">
              {starredTotal} Starred
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Every slide you star inside the course compiles automatically into a 1-page last-night revision sheet.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A54B22] dark:text-[#E6A63A]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Auto-saves last read slide across mobile &amp; laptop</span>
        </div>
      </div>

      {/* Right Floating 3D Smartphone Hardware Frame */}
      <div className="lg:col-span-7 flex justify-center relative">
        {/* Floating 3D Micro-Badges Around Phone */}
        <div className="hidden sm:flex items-center gap-2 absolute -left-2 top-10 z-20 rounded-2xl bg-white dark:bg-[#1E293B] border border-black/[0.08] dark:border-white/15 px-3.5 py-2 shadow-xl text-xs font-bold text-[#14382C] dark:text-white animate-float-3d">
          <BookOpen className="h-4 w-4 text-[#A54B22]" />
          3-Min Commute Revision
        </div>

        {justStarred && (
          <div className="absolute -top-3 right-4 z-30 rounded-full bg-[#14382C] text-[#E6A63A] border border-[#E6A63A]/40 px-4 py-1.5 shadow-2xl text-xs font-bold inline-flex items-center gap-1.5 animate-fade-slide-up">
            <CheckCircle2 className="h-3.5 w-3.5" /> +1 Added to Cram Sheet!
          </div>
        )}

        <Tilt3DCard
          maxTilt={7}
          className="w-full max-w-[430px] rounded-[42px] p-3 bg-gradient-to-b from-[#1E2547] via-[#14382C] to-[#0B1026] shadow-[0_32px_70px_-16px_rgba(20, 56, 44,0.5)] border-2 border-white/20"
        >
          {/* Inner Phone Display */}
          <div
            className={`rounded-[32px] overflow-hidden transition-colors duration-300 ${
              oledMode ? "bg-[#090D18] text-white" : "bg-[#F6F0E3] text-[#14382C]"
            }`}
          >
            {/* Dynamic Island & Status Bar */}
            <div className="px-5 pt-3 pb-2 flex items-center justify-between text-[10px] font-mono opacity-80">
              <span>9:41 AM</span>
              <span className="h-4 w-24 rounded-full bg-black text-[9px] text-[#E6A63A] flex items-center justify-center font-bold tracking-wider">
                instantकअ
              </span>
              <button
                type="button"
                onClick={() => setOledMode((m) => !m)}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer border ${
                  oledMode
                    ? "bg-white/10 text-[#E6A63A] border-white/15"
                    : "bg-[#14382C]/10 text-[#14382C] border-[#14382C]/15"
                }`}
              >
                {oledMode ? <Sun className="h-2.5 w-2.5" /> : <Moon className="h-2.5 w-2.5" />}
                {oledMode ? "Day" : "OLED"}
              </button>
            </div>

            {/* Slide Top Ribbon */}
            <div className="mx-4 mt-1 rounded-2xl bg-gradient-to-r from-[#14382C] to-[#A54B22] text-white px-4 py-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#E6A63A] font-bold truncate">
                {slide.chapter}
              </span>
              <button
                type="button"
                onClick={toggleStar}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                  isStarred
                    ? "bg-[#E6A63A] text-[#14382C]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Star className={`h-3 w-3 ${isStarred ? "fill-current" : ""}`} />
                {isStarred ? "Starred" : "Star"}
              </button>
            </div>

            {/* Slide Content Card */}
            <div
              key={slide.id}
              className="p-5 space-y-4 min-h-[250px] flex flex-col justify-between animate-fade-slide-up"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#A54B22]">
                    SLIDE 0{slide.page} / 0{PREVIEW_SLIDES.length}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug">
                  {slide.title}
                </h3>
                <ul
                  className={`space-y-2 text-xs sm:text-sm ${
                    oledMode ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  {slide.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A54B22] mt-1.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`rounded-2xl p-3 text-xs flex items-center gap-2 border ${
                  oledMode
                    ? "bg-white/[0.06] border-[#E6A63A]/30 text-white"
                    : "bg-white border-[#A54B22]/20 text-[#14382C] shadow-xs"
                }`}
              >
                <Sparkles className="h-4 w-4 text-[#A54B22] shrink-0" />
                <span>
                  <strong>Hook:</strong> {slide.hook}
                </span>
              </div>
            </div>

            {/* Phone Bottom Gesture Navigation Bar */}
            <div
              className={`px-4 py-3 border-t flex items-center justify-between ${
                oledMode ? "border-white/10 bg-white/[0.03]" : "border-black/[0.06] bg-white"
              }`}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setIdx((i) => (i - 1 + PREVIEW_SLIDES.length) % PREVIEW_SLIDES.length)
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-1.5">
                {PREVIEW_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Slide ${s.page}`}
                    onClick={() => setIdx(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === idx
                        ? "w-7 bg-[#A54B22]"
                        : oledMode
                        ? "w-2 bg-white/25"
                        : "w-2 bg-slate-300"
                    }`}
                  />
                ))}
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setIdx((i) => (i + 1) % PREVIEW_SLIDES.length)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
