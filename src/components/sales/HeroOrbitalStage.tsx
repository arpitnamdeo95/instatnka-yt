"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Sparkles,
  BookOpen,
  Clock,
  ArrowRight,
  Landmark,
  IndianRupee,
  Rocket,
  Globe2,
  Shield,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface OrbitalTopic {
  id: string;
  short: string;
  quarter: string;
  title: string;
  fact: string;
  hook: string;
  mins: number;
  slides: number;
  badgeCls: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ORBITAL_TOPICS: OrbitalTopic[] = [
  {
    id: "polity",
    short: "Polity",
    quarter: "JAN–FEB",
    title: "Constitutional Bodies & Key Bills 2026",
    fact: "Election Commission under Part XV (Art. 324): CEC + 2 ECs serving 6 yrs or up to age 65.",
    hook: "3-2-4 = 3 Commissioners • 24×7 Fair Polls",
    mins: 16,
    slides: 12,
    badgeCls: "bg-emerald-700 text-white",
    icon: Landmark,
  },
  {
    id: "economy",
    short: "Budget",
    quarter: "MAR–APR",
    title: "Union Budget, Fiscal Deficit & Schemes",
    fact: "PM Surya Ghar targets 1 Crore households with up to 300 units of free rooftop solar power.",
    hook: "Surya = Sun → 300 Free Units / Month",
    mins: 18,
    slides: 14,
    badgeCls: "bg-[#B45309] text-white",
    icon: IndianRupee,
  },
  {
    id: "space",
    short: "ISRO",
    quarter: "MAY–JUN",
    title: "ISRO Missions, Space & Frontier Tech",
    fact: "Aditya-L1 stationed at Sun–Earth Lagrange Point L1 (1.5M km) aboard PSLV-C57.",
    hook: "Aditya (Sun) parked at L1 Spot",
    mins: 15,
    slides: 11,
    badgeCls: "bg-[#5B21B6] text-white",
    icon: Rocket,
  },
  {
    id: "summits",
    short: "Summits",
    quarter: "JUL–AUG",
    title: "G20, BRICS, QUAD & Global Diplomacy",
    fact: "India's Global South initiatives, bilateral corridors & climate finance commitments.",
    hook: "Host + Theme + Declaration = Guaranteed Marks",
    mins: 17,
    slides: 13,
    badgeCls: "bg-teal-700 text-white",
    icon: Globe2,
  },
  {
    id: "defence",
    short: "Defence",
    quarter: "SEP–OCT",
    title: "Joint Exercises, DRDO & Indigenous Tech",
    fact: "Bilateral naval, air & army exercises mapped by partner country and location.",
    hook: "Name Prefix = Partner Nation Code",
    mins: 16,
    slides: 10,
    badgeCls: "bg-[#C2410C] text-white",
    icon: Shield,
  },
  {
    id: "awards",
    short: "Awards",
    quarter: "NOV–DEC",
    title: "Bharat Ratna, Padma & Grand Slams",
    fact: "National civilian honours, Nobel laureates, Thomas/Uber Cups & Olympic milestones.",
    hook: "T = Thomas (Men) • U = Uber (Women)",
    mins: 15,
    slides: 12,
    badgeCls: "bg-rose-700 text-white",
    icon: Trophy,
  },
];

export function HeroOrbitalStage({
  previewHref,
  firstPartTitle,
}: {
  previewHref: string;
  firstPartTitle: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % ORBITAL_TOPICS.length);
    }, 3600);
    return () => clearInterval(id);
  }, [paused]);

  const active = ORBITAL_TOPICS[activeIdx];
  const ActiveIcon = active.icon;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="h-full rounded-[28px] bg-[#142620] text-white p-5 sm:p-7 shadow-sm border border-emerald-950/40 flex flex-col justify-between gap-5"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-[11px] uppercase tracking-wider text-emerald-100/80 font-bold">
            2026 Syllabus Preview
          </span>
        </div>
        <span className="text-[11px] font-semibold text-amber-300">
          6 Core Modules
        </span>
      </div>

      <div className="space-y-4">
        {/* 6 Multi-Color Module Selector Pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {ORBITAL_TOPICS.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`rounded-xl p-2 text-center transition-colors cursor-pointer border flex flex-col items-center gap-1 ${
                  isSelected
                    ? "bg-amber-300 text-[#142620] border-amber-300 font-bold"
                    : "bg-white/[0.06] text-white/80 border-white/10 hover:bg-white/12"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isSelected ? "text-[#142620]" : "text-amber-300"
                  }`}
                />
                <span className="text-[11px] font-bold leading-none">{item.short}</span>
                <span
                  className={`text-[9px] font-mono ${
                    isSelected ? "text-[#142620]/75" : "text-white/50"
                  }`}
                >
                  {item.quarter}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Module Preview Card */}
        <div
          key={active.id}
          className="rounded-2xl bg-white/[0.08] border border-white/15 p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg ${active.badgeCls} px-2.5 py-1 text-[11px] font-bold`}
            >
              <ActiveIcon className="h-3.5 w-3.5" />
              {active.quarter}
            </span>
            <div className="flex items-center gap-2 text-[11px] text-emerald-100/80">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-amber-300" /> {active.mins}m
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-amber-300" /> {active.slides} slides
              </span>
            </div>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-white">
            {active.title}
          </h3>

          <p className="text-xs sm:text-sm text-emerald-50/85 leading-relaxed">
            {active.fact}
          </p>

          <div className="rounded-xl bg-black/25 border border-amber-300/30 px-3.5 py-2.5 flex items-center gap-2 text-xs">
            <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
            <span className="text-white/95">
              <strong className="text-amber-300">Memory Trick:</strong> {active.hook}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Free Sample Lesson Dock */}
      <div className="rounded-xl bg-black/25 border border-white/15 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={previewHref} className="shrink-0">
            <span className="h-10 w-10 rounded-xl bg-amber-300 text-[#142620] flex items-center justify-center shadow-xs">
              <Play className="h-4 w-4 fill-current ml-0.5" />
            </span>
          </Link>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">
              Free Sample Lesson
            </p>
            <p className="text-xs font-bold text-white truncate">{firstPartTitle}</p>
          </div>
        </div>

        <Link href={previewHref} className="shrink-0">
          <Button
            variant="secondary"
            size="sm"
            className="bg-white text-[#142620] hover:bg-amber-300 border-none text-xs font-bold"
          >
            Open <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
