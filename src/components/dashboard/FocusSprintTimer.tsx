"use client";

import React, { useEffect, useState } from "react";
import { Timer, Play, Pause, RotateCcw } from "lucide-react";

const SPRINT_SECONDS = 15 * 60; // 15-minute InstantKA Focus Sprint

export function FocusSprintTimer() {
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const pct = Math.round(((SPRINT_SECONDS - secondsLeft) / SPRINT_SECONDS) * 100);

  return (
    <div
      className={`hidden md:inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-all shadow-xs ${
        running
          ? "bg-[#0F172A] text-white border-[#4F46E5]/60 shadow-[0_6px_18px_rgba(79, 70, 229,0.3)]"
          : "bg-white dark:bg-[#151E32] text-[#181A1F] dark:text-slate-200 border-black/[0.06] dark:border-white/10"
      }`}
    >
      <Timer
        className={`h-3.5 w-3.5 ${
          running ? "text-[#FCD34D] animate-pulse" : "text-[#4F46E5]"
        }`}
      />
      <span className="font-mono font-bold tracking-tight">
        {mins}:{secs}
      </span>
      {running && (
        <span className="hidden xl:inline text-[10px] text-[#FCD34D] font-mono">
          {pct}%
        </span>
      )}
      <button
        type="button"
        onClick={() => {
          if (secondsLeft === 0) setSecondsLeft(SPRINT_SECONDS);
          setRunning((r) => !r);
        }}
        title={running ? "Pause 15-min Focus Sprint" : "Start 15-min Focus Sprint"}
        className={`h-5 w-5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          running
            ? "bg-[#FCD34D] text-[#0F172A]"
            : "bg-[#4F46E5]/10 text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white"
        }`}
      >
        {running ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5 ml-0.5" />}
      </button>
      {secondsLeft !== SPRINT_SECONDS && (
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(SPRINT_SECONDS);
          }}
          title="Reset 15-min Timer"
          className="text-slate-400 hover:text-current cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
