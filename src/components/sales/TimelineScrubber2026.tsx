"use client";

import React, { useEffect, useState } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  Layers,
  Flame,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface MonthCapsule {
  code: string;
  month: string;
  theme: string;
  grad: string;
  yieldPct: number;
  mins: number;
  slides: number;
  highlights: string[];
  hook: string;
}

const MONTHS_2026: MonthCapsule[] = [
  {
    code: "JAN",
    month: "January 2026",
    theme: "Republic Day Honours & Padma Awards",
    grad: "from-[#14382C] via-indigo-600 to-cyan-500",
    yieldPct: 96,
    mins: 17,
    slides: 14,
    highlights: [
      "Padma Vibhushan, Padma Bhushan & Gallantry Awardees 2026",
      "Republic Day Chief Guest, Tableaux Winners & Bilateral MoUs",
      "Australian Open 2026 Champions & ICC Annual Honours",
    ],
    hook: "Jan = Republic Honours + First Grand Slam of the Year.",
  },
  {
    code: "FEB",
    month: "February 2026",
    theme: "Union Budget 2026–27 & Economic Survey",
    grad: "from-emerald-600 via-teal-600 to-cyan-600",
    yieldPct: 99,
    mins: 20,
    slides: 16,
    highlights: [
      "Fiscal Deficit Target, Capex Outlay & Tax Slab Revisions",
      "Flagship Welfare & Green Energy Allocations (PM Surya Ghar)",
      "Economic Survey GDP Growth Projections & Sectoral Trends",
    ],
    hook: "Feb = Budget Numbers + Deficit Targets (2–3 Direct Questions).",
  },
  {
    code: "MAR",
    month: "March 2026",
    theme: "Constitutional Appointments & Global Indices",
    grad: "from-violet-600 via-purple-600 to-indigo-600",
    yieldPct: 92,
    mins: 16,
    slides: 12,
    highlights: [
      "Election Commission, CAG, UPSC & Regulatory Appointments",
      "World Happiness, Gender Gap & Human Development Rankings",
      "Bilateral Naval & Air Force Exercises Across Indo-Pacific",
    ],
    hook: "Rank + Issuing Body + Top Country = 100% Index Marks.",
  },
  {
    code: "APR",
    month: "April 2026",
    theme: "RBI Monetary Policy & Climate Tech",
    grad: "from-[#14382C] via-blue-600 to-indigo-700",
    yieldPct: 90,
    mins: 15,
    slides: 11,
    highlights: [
      "RBI First Bi-Monthly MPC Repo Rate, SDF & Inflation Stance",
      "National Green Hydrogen & Semiconductor Fab Milestones",
      "GI Tags Awarded Across Indian States & Heritage Sites",
    ],
    hook: "Repo = RBI Lends • Reverse/SDF = RBI Absorbs Liquidity.",
  },
  {
    code: "MAY",
    month: "May 2026",
    theme: "ISRO Space Launches & Defence Tech",
    grad: "from-amber-500 via-orange-500 to-rose-500",
    yieldPct: 95,
    mins: 18,
    slides: 13,
    highlights: [
      "Gaganyaan Crew Module Tests, Aditya-L1 Data & EOS Launches",
      "DRDO Indigenous Missile Trials & Naval Fleet Commissions",
      "World Press Freedom & Biodiversity Conservation Summits",
    ],
    hook: "Launch Vehicle + Orbit + Payload = Complete ISRO Question.",
  },
  {
    code: "JUN",
    month: "June 2026",
    theme: "G7 Outreach, Environment & French Open",
    grad: "from-teal-600 via-emerald-600 to-green-600",
    yieldPct: 91,
    mins: 16,
    slides: 12,
    highlights: [
      "India at G7 Outreach Summit & Strategic Trade Corridors",
      "World Environment Day Theme, Ramsar Wetland Additions",
      "Roland-Garros Champions & FIFA / Cricket Tournament Milestones",
    ],
    hook: "June 5 = Environment + New Ramsar Sites Count.",
  },
  {
    code: "JUL",
    month: "July 2026",
    theme: "Monsoon Session Bills & Wimbledon",
    grad: "from-[#14382C] via-blue-700 to-sky-500",
    yieldPct: 94,
    mins: 17,
    slides: 13,
    highlights: [
      "Key Parliamentary Bills Passed & Standing Committee Reports",
      "NITI Aayog SDG India Index & State Innovation Rankings",
      "Wimbledon Grass-Court Winners & International Chess Olympiads",
    ],
    hook: "SDG Index = NITI Aayog • Top State + Composite Score.",
  },
  {
    code: "AUG",
    month: "August 2026",
    theme: "National Space Day & Independence Announcements",
    grad: "from-orange-500 via-amber-500 to-yellow-500",
    yieldPct: 95,
    mins: 16,
    slides: 12,
    highlights: [
      "August 23 National Space Day Honours & Lunar Research Updates",
      "Red Fort Flagship Missions & National Sports Awards",
      "ASEAN & BIMSTEC Ministerial Outcomes",
    ],
    hook: "Aug 23 = Shiv Shakti Point & National Space Day.",
  },
  {
    code: "SEP",
    month: "September 2026",
    theme: "UNGA, QUAD & Global Innovation Index",
    grad: "from-purple-600 via-fuchsia-600 to-pink-600",
    yieldPct: 93,
    mins: 17,
    slides: 12,
    highlights: [
      "QUAD Leaders' Declaration, UNGA Reforms & Global South Voice",
      "WIPO Global Innovation Index & Swachh Survekshan Rankings",
      "US Open Grand Slam Winners & Asian Sporting Championships",
    ],
    hook: "WIPO = Global Innovation Index (Geneva HQ).",
  },
  {
    code: "OCT",
    month: "October 2026",
    theme: "Nobel Prizes 2026 & IMF World Outlook",
    grad: "from-rose-600 via-red-600 to-orange-500",
    yieldPct: 98,
    mins: 19,
    slides: 15,
    highlights: [
      "All 6 Nobel Prizes 2026 — Laureates, Discoveries & Memory Hooks",
      "IMF World Economic Outlook & World Bank Logistics Reports",
      "BRICS Summit Host, New Members & Payment Initiatives",
    ],
    hook: "6 Nobels = 5 Stockholm + Peace Prize in Oslo.",
  },
  {
    code: "NOV",
    month: "November 2026",
    theme: "COP Climate Summit & G20 Declarations",
    grad: "from-blue-700 via-indigo-700 to-violet-700",
    yieldPct: 97,
    mins: 18,
    slides: 14,
    highlights: [
      "UNFCCC COP Climate Finance Targets & India's Net-Zero Pledges",
      "G20 Leaders' Summit Host Troika & Digital Public Infrastructure",
      "Booker Prize, Sahitya Akademi & IFFI Golden Peacock Winners",
    ],
    hook: "COP Host City + Climate Fund Name = Direct Prelims Hit.",
  },
  {
    code: "DEC",
    month: "December 2026",
    theme: "Year-End Grand Wrap & Final Cram Vault",
    grad: "from-[#14382C] via-[#A54B22] to-sky-500",
    yieldPct: 99,
    mins: 20,
    slides: 16,
    highlights: [
      "Complete 2026 Master Revision: Top 150 Schemes, Bills & Summits",
      "Year-End RBI Policy, Defence Acquisitions & Chief Justices",
      "One-Page Exam-Eve Cram Sheet Consolidation for 2027 Exams",
    ],
    hook: "Dec Wrap = Lock All 12 Months Before January Exam Season.",
  },
];

export function TimelineScrubber2026({
  onEnrollClick,
}: {
  onEnrollClick: () => void;
}) {
  const [idx, setIdx] = useState(1); // Start on FEB (Union Budget — high visual punch)
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % MONTHS_2026.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const prevIdx = (idx - 1 + MONTHS_2026.length) % MONTHS_2026.length;
  const nextIdx = (idx + 1) % MONTHS_2026.length;

  const current = MONTHS_2026[idx];
  const prev = MONTHS_2026[prevIdx];
  const next = MONTHS_2026[nextIdx];

  const selectMonth = (newIdx: number) => {
    setAutoPlay(false);
    setIdx((newIdx + MONTHS_2026.length) % MONTHS_2026.length);
  };

  return (
    <div className="rounded-[34px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-10 shadow-[0_24px_64px_-24px_rgba(20, 56, 44,0.16)] space-y-8 overflow-hidden">
      {/* Header + Auto-Reel Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="amber">
            <Calendar className="h-3.5 w-3.5" /> Interactive 2026 Time-Machine
          </Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white">
            Scrub Through All 12 Months of 2026 in Seconds
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Click any month or press <strong className="text-[#14382C] dark:text-white">Auto-Reel</strong> to inspect how InstantKA condenses every single month of 2026 into one crisp video sprint + visual slide deck.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer border ${
              autoPlay
                ? "bg-[#14382C] dark:bg-[#A54B22] text-white border-transparent shadow-md"
                : "bg-[#F6F0E3] dark:bg-white/10 text-[#14382C] dark:text-white border-black/10 dark:border-white/10"
            }`}
          >
            {autoPlay ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#E6A63A]" /> Auto-Reel Playing
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#A54B22] dark:text-[#E6A63A]" /> Play 2026 Reel
              </>
            )}
          </button>
        </div>
      </div>

      {/* 12-Month Kinetic Dial Bar */}
      <div className="space-y-3">
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {MONTHS_2026.map((m, i) => {
            const active = i === idx;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => selectMonth(i)}
                className={`rounded-2xl py-2.5 px-1 text-center font-mono text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-b from-[#A54B22] to-[#14382C] text-white shadow-[0_10px_22px_-6px_rgba(165, 75, 34,0.65)] -translate-y-1 scale-105"
                    : "bg-[#F6F0E3] dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:bg-[#ECE4D0] dark:hover:bg-white/12"
                }`}
              >
                {m.code}
              </button>
            );
          })}
        </div>

        {/* Continuous Scrubber Track */}
        <div className="relative h-2 rounded-full bg-[#F6F0E3] dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A54B22] via-[#E6A63A] to-[#E6A63A] transition-all duration-500 ease-out"
            style={{ width: `${((idx + 1) / MONTHS_2026.length) * 100}%` }}
          />
        </div>
      </div>

      {/* 3D Perspective Coverflow Stage */}
      <div className="relative perspective-1000 py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left 3D Tilted Preview Card (Desktop) */}
          <button
            type="button"
            onClick={() => selectMonth(prevIdx)}
            className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-[24px] bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/10 p-5 text-left opacity-70 hover:opacity-100 transition-all duration-300 cursor-pointer h-64"
            style={{
              transform: "perspective(900px) rotateY(16deg) scale(0.94)",
            }}
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>← PREV</span>
              <span>{prev.code} 2026</span>
            </div>
            <div>
              <p className="text-xs font-bold text-[#A54B22] mb-1">{prev.month}</p>
              <p className="font-serif text-lg font-bold text-[#14382C] dark:text-white line-clamp-2">
                {prev.theme}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {prev.mins}m video • {prev.slides} slides
            </span>
          </button>

          {/* Center Active 3D Hero Capsule */}
          <div
            key={current.code}
            className="lg:col-span-6 rounded-[28px] overflow-hidden border border-black/[0.08] dark:border-white/15 bg-white dark:bg-[#0E1C17] shadow-[0_26px_60px_-18px_rgba(20, 56, 44,0.28)] animate-fade-slide-up"
          >
            {/* Dynamic Quarter Gradient Header */}
            <div
              className={`bg-gradient-to-r ${current.grad} p-6 text-white flex flex-wrap items-center justify-between gap-3`}
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-white/85 font-bold">
                  {current.month} • Year-End Capsule
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
                  {current.theme}
                </h3>
              </div>
              <span className="rounded-2xl bg-black/25 backdrop-blur-xs border border-white/20 px-3.5 py-2 text-center">
                <span className="block font-mono text-lg font-bold text-[#E6A63A] leading-none">
                  {current.yieldPct}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-white/80">
                  Exam Yield
                </span>
              </span>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECE4D0] dark:bg-[#14382C]/15 text-[#A54B22] dark:text-[#E6A63A] px-3 py-1">
                  <Clock className="h-3.5 w-3.5" /> {current.mins} Min Crisp Video
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3 py-1">
                  <Layers className="h-3.5 w-3.5" /> {current.slides} Swipeable Slides
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-1">
                  <Flame className="h-3.5 w-3.5" /> 5 Active-Recall MCQs
                </span>
              </div>

              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                {current.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-[#A54B22] mt-2 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-2xl bg-[#14382C] text-white px-4 py-3 text-xs flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#E6A63A] shrink-0" />
                <span>
                  <strong className="text-[#E6A63A]">Instant Hook:</strong> {current.hook}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => selectMonth(prevIdx)}
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => selectMonth(nextIdx)}
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <Button variant="primary" size="sm" onClick={onEnrollClick}>
                  Unlock All 12 Months
                </Button>
              </div>
            </div>
          </div>

          {/* Right 3D Tilted Preview Card (Desktop) */}
          <button
            type="button"
            onClick={() => selectMonth(nextIdx)}
            className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-[24px] bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/10 p-5 text-left opacity-70 hover:opacity-100 transition-all duration-300 cursor-pointer h-64"
            style={{
              transform: "perspective(900px) rotateY(-16deg) scale(0.94)",
            }}
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>{next.code} 2026</span>
              <span>NEXT →</span>
            </div>
            <div>
              <p className="text-xs font-bold text-[#A54B22] mb-1">{next.month}</p>
              <p className="font-serif text-lg font-bold text-[#14382C] dark:text-white line-clamp-2">
                {next.theme}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {next.mins}m video • {next.slides} slides
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
