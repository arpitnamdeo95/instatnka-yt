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
      className="h-full rounded-2xl bg-white dark:bg-[#111114] text-zinc-900 dark:text-white p-5 sm:p-6 shadow-2xs border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between gap-5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          2026 Syllabus Preview
        </span>
        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          6 Core Modules
        </span>
      </div>

      <div className="space-y-4">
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
                    ? "bg-zinc-900 dark:bg-blue-600 text-white border-zinc-900 dark:border-blue-600"
                    : "bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-white" : "text-zinc-500"}`} />
                <span className="text-[11px] font-semibold leading-none">{item.short}</span>
                <span
                  className={`text-[9px] font-mono ${
                    isSelected ? "text-zinc-300" : "text-zinc-400"
                  }`}
                >
                  {item.quarter}
                </span>
              </button>
            );
          })}
        </div>

        <div
          key={active.id}
          className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-semibold">
              <ActiveIcon className="h-3.5 w-3.5" />
              {active.quarter}
            </span>
            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {active.mins}m
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3 w-3" /> {active.slides} slides
              </span>
            </div>
          </div>

          <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-zinc-900 dark:text-white">
            {active.title}
          </h3>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {active.fact}
          </p>

          <div className="rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 px-3.5 py-2.5 flex items-center gap-2 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="text-zinc-700 dark:text-zinc-300">
              <strong className="text-zinc-900 dark:text-white">Memory Trick:</strong> {active.hook}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={previewHref} className="shrink-0">
            <span className="h-9 w-9 rounded-lg bg-zinc-900 dark:bg-blue-600 text-white flex items-center justify-center">
              <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
            </span>
          </Link>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
              Free Sample Lesson
            </p>
            <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
              {firstPartTitle}
            </p>
          </div>
        </div>

        <Link href={previewHref} className="shrink-0">
          <Button variant="outline" size="sm" className="text-xs">
            Open <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
