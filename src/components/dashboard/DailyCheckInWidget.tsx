"use client";

import React, { useEffect, useState } from "react";
import { Flame, CheckCircle2, XCircle, RotateCcw, Sparkles } from "lucide-react";

interface DailyMcq {
  id: string;
  tag: string;
  question: string;
  options: string[];
  correctIndex: number;
  note: string;
}

const DAILY_QUESTIONS: DailyMcq[] = [
  {
    id: "q1",
    tag: "Polity",
    question: "Which Article of the Indian Constitution provides for the Comptroller and Auditor General (CAG)?",
    options: ["Article 76", "Article 148", "Article 280", "Article 324"],
    correctIndex: 1,
    note: "Article 148 establishes the CAG; tenure is 6 years or 65 years of age.",
  },
  {
    id: "q2",
    tag: "Economy",
    question: "In RBI's Liquidity Adjustment Facility (LAF) corridor, which tool acts as the floor rate without collateral?",
    options: ["Repo Rate", "Marginal Standing Facility (MSF)", "Standing Deposit Facility (SDF)", "Cash Reserve Ratio (CRR)"],
    correctIndex: 2,
    note: "SDF is the floor of the LAF corridor and absorbs liquidity without government securities collateral.",
  },
  {
    id: "q3",
    tag: "Sci-Tech",
    question: "Which human-rated launch vehicle is designated for India's Gaganyaan human spaceflight mission?",
    options: ["PSLV-XL", "SSLV", "HLVM3", "GSLV Mk-II"],
    correctIndex: 2,
    note: "Human-rated LVM3 (HLVM3) carries the Gaganyaan orbital module to Low Earth Orbit.",
  },
  {
    id: "q4",
    tag: "Environment",
    question: "What is India's official Net-Zero greenhouse gas emissions target year announced under Panchamrit?",
    options: ["2047", "2050", "2060", "2070"],
    correctIndex: 3,
    note: "India targets 500 GW non-fossil capacity by 2030 and Net Zero by 2070.",
  },
  {
    id: "q5",
    tag: "Awards",
    question: "Which Article of the Indian Constitution bars citizens from using civilian awards (like Padma awards) as prefixes or suffixes?",
    options: ["Article 14", "Article 17", "Article 18", "Article 21"],
    correctIndex: 2,
    note: "Article 18 (Abolition of Titles) — affirmed by the Supreme Court in Balaji Raghavan (1996).",
  },
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function DailyCheckInWidget({ userId }: { userId: string }) {
  const storageKey = `instantka_daily_checkin_${userId || "guest"}`;
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [streak, setStreak] = useState(1);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as { lastDate?: string; streak?: number; lastScore?: number };
          if (parsed.streak) setStreak(parsed.streak);
          if (parsed.lastDate === getTodayKey()) {
            setFinished(true);
            setScore(parsed.lastScore ?? 0);
          }
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  const current = DAILY_QUESTIONS[idx];

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const nextScore = optIdx === current.correctIndex ? score + 1 : score;
    setScore(nextScore);

    if (idx === DAILY_QUESTIONS.length - 1) {
      const today = getTodayKey();
      let nextStreak = 1;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const prev = JSON.parse(raw) as { lastDate?: string; streak?: number };
          const yesterday = getYesterdayKey();
          if (prev.lastDate === yesterday) {
            nextStreak = (prev.streak || 1) + 1;
          } else if (prev.lastDate === today) {
            nextStreak = prev.streak || 1;
          }
        }
        localStorage.setItem(
          storageKey,
          JSON.stringify({ lastDate: today, streak: nextStreak, lastScore: nextScore })
        );
      } catch {
        // ignore
      }
      setStreak(nextStreak);
    }
  };

  const handleNext = () => {
    if (idx + 1 < DAILY_QUESTIONS.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#181A1F] dark:text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563EB]" /> 60-Second Daily 5-MCQ Check-In
          </h2>
          <p className="text-[11px] text-slate-400">Quick high-yield recall to keep your streak alive</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-bold">
          <Flame className="h-3.5 w-3.5" /> {streak} Day Streak
        </span>
      </div>

      {finished ? (
        <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-[#C9F269] text-[#181A1F] px-2.5 py-0.5 text-[11px] font-bold">
              Today&apos;s Check-In Complete
            </span>
            <p className="text-lg font-bold text-[#181A1F] dark:text-white">
              You scored {score} / {DAILY_QUESTIONS.length} today!
            </p>
            <p className="text-xs text-slate-500">
              Come back tomorrow to extend your streak to {streak + 1} days.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181A1F] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Practice Again
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 font-bold">
              {current.tag}
            </span>
            <span className="font-mono text-slate-400">
              Q{idx + 1} / {DAILY_QUESTIONS.length}
            </span>
          </div>

          <p className="text-sm font-semibold text-[#181A1F] dark:text-white leading-snug">
            {current.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {current.options.map((opt, optIdx) => {
              const isAnswered = selected !== null;
              const isCorrect = optIdx === current.correctIndex;
              const isChosen = selected === optIdx;
              let cls =
                "border-black/[0.08] dark:border-white/10 bg-[#F8F9FB] dark:bg-white/[0.03] hover:border-blue-500/50";
              if (isAnswered) {
                if (isCorrect)
                  cls = "border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200";
                else if (isChosen)
                  cls = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-300";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelect(optIdx)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                >
                  <span>{opt}</span>
                  {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                  {isAnswered && isChosen && !isCorrect && (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-600/8 dark:bg-blue-500/10 border border-blue-500/20 p-3">
              <p className="text-xs text-slate-700 dark:text-slate-200 flex-1">{current.note}</p>
              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-[#181A1F] dark:bg-blue-600 text-white px-4 py-1.5 text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer shrink-0"
              >
                {idx + 1 < DAILY_QUESTIONS.length ? "Next Question →" : "Finish Check-In"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
