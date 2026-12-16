"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Sparkles,
  BookOpen,
  Clock,
  ArrowRight,
  Radar,
  Orbit,
  Landmark,
  IndianRupee,
  Rocket,
  Globe2,
  Shield,
  Trophy,
} from "lucide-react";
import { RadarMastery3D } from "@/components/dashboard/RadarMastery3D";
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
  color: string;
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
    color: "from-[#14382C] to-indigo-600",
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
    color: "from-emerald-600 to-teal-600",
    icon: IndianRupee,
  },
  {
    id: "space",
    short: "ISRO",
    quarter: "MAY–JUN",
    title: "ISRO Missions, Space & Frontier AI",
    fact: "Aditya-L1 stationed at Sun–Earth Lagrange Point L1 (1.5M km) aboard PSLV-C57.",
    hook: "Aditya (Sun) parked at L1 Spot",
    mins: 15,
    slides: 11,
    color: "from-violet-600 to-purple-600",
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
    color: "from-[#14382C] to-[#1B4A3A]",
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
    color: "from-amber-500 to-orange-600",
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
    color: "from-rose-500 to-pink-600",
    icon: Trophy,
  },
];

const HERO_RADAR_AXES = [
  { label: "Polity", value: 94, detail: "Key Bills & Acts" },
  { label: "Economy", value: 88, detail: "Budget & RBI" },
  { label: "Sci-Tech", value: 91, detail: "ISRO & AI" },
  { label: "Awards", value: 95, detail: "Padma & Sports" },
  { label: "Summits", value: 87, detail: "G20 & Global" },
  { label: "Revision", value: 97, detail: "Slide E-Book" },
];

export function HeroOrbitalStage({
  previewHref,
  firstPartTitle,
}: {
  previewHref: string;
  firstPartTitle: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState<"orbit" | "radar">("orbit");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    if (paused || mode !== "orbit") return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % ORBITAL_TOPICS.length);
    }, 3200);
    return () => clearInterval(id);
  }, [paused, mode]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 12 });
  };

  const onLeave = () => {
    setPaused(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const active = ORBITAL_TOPICS[activeIdx];
  const ActiveIcon = active.icon;

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setPaused(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="h-full rounded-[32px] bg-gradient-to-br from-[#0E1C17] via-[#14382C] to-[#1D3587] text-white p-5 sm:p-7 shadow-[0_28px_70px_-16px_rgba(20, 56, 44,0.55)] border border-white/15 relative overflow-hidden flex flex-col justify-between gap-5"
    >
      {/* Animated Conic & Orbital Backdrop Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full border border-dashed border-white/15 animate-spin-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-dashed border-[#E6A63A]/20 animate-spin-reverse-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-[#A54B22]/35 blur-[80px]"
      />

      {/* Top Mode Switcher Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E6A63A] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E6A63A]" />
          </span>
          <span className="text-[11px] font-mono uppercase tracking-wider text-white/80 font-bold">
            2026 Interactive Reactor
          </span>
        </div>

        <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/15 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setMode("orbit")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
              mode === "orbit"
                ? "bg-[#E6A63A] text-[#14382C] shadow-xs"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Orbit className="h-3 w-3" /> 2026 Orbit
          </button>
          <button
            type="button"
            onClick={() => setMode("radar")}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
              mode === "radar"
                ? "bg-[#E6A63A] text-[#14382C] shadow-xs"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Radar className="h-3 w-3" /> 3D Radar
          </button>
        </div>
      </div>

      {mode === "orbit" ? (
        <div
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            transition: "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative z-10 space-y-4 will-change-transform"
        >
          {/* 6 Interactive Orbiting Capsule Nodes */}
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
                  className={`rounded-2xl p-2 text-center transition-all cursor-pointer border flex flex-col items-center gap-1 ${
                    isSelected
                      ? "bg-white text-[#14382C] border-white shadow-[0_10px_25px_rgba(201,242,105,0.3)] -translate-y-1 scale-[1.03]"
                      : "bg-white/[0.07] text-white/80 border-white/10 hover:bg-white/15"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-[#A54B22]" : "text-[#E6A63A]"
                    }`}
                  />
                  <span className="text-[11px] font-bold leading-none">{item.short}</span>
                  <span
                    className={`text-[9px] font-mono ${
                      isSelected ? "text-slate-500" : "text-white/50"
                    }`}
                  >
                    {item.quarter}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Central Levitating 3D Hologram Lesson Card */}
          <div
            key={active.id}
            className="rounded-[24px] bg-white/[0.1] backdrop-blur-md border border-white/20 p-5 space-y-3.5 shadow-2xl animate-fade-slide-up"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${active.color} px-3 py-1 text-[11px] font-bold text-white shadow-sm`}
              >
                <ActiveIcon className="h-3.5 w-3.5" />
                {active.quarter} • 2026 Module
              </span>
              <div className="flex items-center gap-2 text-[11px] font-mono text-white/80">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#E6A63A]" /> {active.mins}m
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3 w-3 text-[#E6A63A]" /> {active.slides} slides
                </span>
              </div>
            </div>

            <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-white">
              {active.title}
            </h3>

            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {active.fact}
            </p>

            {/* Instant Memory Hook Pill */}
            <div className="rounded-xl bg-[#090E24]/70 border border-[#E6A63A]/35 px-3.5 py-2.5 flex items-center gap-2 text-xs">
              <Sparkles className="h-4 w-4 text-[#E6A63A] shrink-0" />
              <span className="text-white/95">
                <strong className="text-[#E6A63A]">Memory Hook:</strong> {active.hook}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 rounded-[24px] bg-white text-[#14382C] p-4 animate-fade-slide-up">
          <RadarMastery3D axes={HERO_RADAR_AXES} />
        </div>
      )}

      {/* Bottom Free Sample Lesson Dock */}
      <div className="relative z-10 rounded-2xl bg-black/30 border border-white/15 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={previewHref} className="relative shrink-0 group">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-[#E6A63A]/60 animate-pulse-ring"
            />
            <span className="relative h-10 w-10 rounded-xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Play className="h-4 w-4 fill-current ml-0.5" />
            </span>
          </Link>
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#E6A63A] font-bold">
              Free Sample Lesson + Slide Deck
            </p>
            <p className="text-xs font-bold text-white truncate">{firstPartTitle}</p>
          </div>
        </div>

        <Link href={previewHref} className="shrink-0">
          <Button
            variant="secondary"
            size="sm"
            className="bg-white text-[#14382C] hover:bg-[#E6A63A] border-none text-xs"
          >
            Watch <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
