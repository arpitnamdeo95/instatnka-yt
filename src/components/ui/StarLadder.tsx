"use client";

import React, { useState } from "react";
import { Star, Sparkles } from "lucide-react";

interface StarLadderProps {
  completedCount: number;
  totalCount: number;
}

export function StarLadder({ completedCount, totalCount }: StarLadderProps) {
  const safeTotal = Math.max(1, totalCount);
  const [simulated, setSimulated] = useState(completedCount);
  const pct = Math.min(100, Math.round((simulated / safeTotal) * 100));

  const stages = [
    { label: "Ignite", minPct: 0, desc: "Started 2026 Sprints" },
    { label: "Momentum", minPct: 40, desc: "Consistent Daily Recall" },
    { label: "Exam-Ready", minPct: 80, desc: "Full Year Mastered" },
  ];

  return (
    <div className="h-full rounded-[28px] border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#121A2B] p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Star Ladder
          </span>
          <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#C9F269]">
            {pct}% Mastery
          </span>
        </div>
        <h3 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white">
          Drag Slider to Preview Your Mastery Climb
        </h3>
      </div>

      {/* Interactive Progress Simulator */}
      <div className="space-y-2">
        <input
          type="range"
          min={1}
          max={safeTotal}
          value={simulated}
          aria-label="Simulate completed lessons"
          onChange={(e) => setSimulated(Number(e.target.value))}
          className="w-full accent-[#2563EB] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-400">
          <span>
            {simulated} / {safeTotal} Parts Completed
          </span>
          <span>Drag to test →</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stages.map((st) => {
          const unlocked = pct >= st.minPct;
          return (
            <div
              key={st.label}
              className={`rounded-2xl border p-3.5 text-center space-y-1.5 transition-all duration-300 ${
                unlocked
                  ? "border-amber-400/70 bg-gradient-to-b from-amber-50 to-white dark:from-amber-500/15 dark:to-[#0B101B] text-[#141B5E] dark:text-white shadow-sm -translate-y-0.5"
                  : "border-black/[0.06] dark:border-white/[0.06] bg-[#F6F7FA] dark:bg-white/[0.03] text-slate-400 opacity-70"
              }`}
            >
              <Star
                className={`h-6 w-6 mx-auto transition-transform duration-300 ${
                  unlocked ? "text-amber-400 fill-amber-400 scale-110" : "text-slate-300 dark:text-slate-600"
                }`}
              />
              <p className="font-bold text-xs sm:text-sm">{st.label}</p>
              <p className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                {st.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
