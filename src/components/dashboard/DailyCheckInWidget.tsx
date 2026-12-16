"use client";

import React, { useEffect, useState } from "react";
import {
  Flame,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  ArrowRight,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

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
    question:
      "Which Article of the Indian Constitution provides for the Comptroller and Auditor General (CAG)?",
    options: ["Article 76", "Article 148", "Article 280", "Article 324"],
    correctIndex: 1,
    note: "Article 148 establishes the CAG; tenure is 6 years or 65 years of age.",
  },
  {
    id: "q2",
    tag: "Economy",
    question:
      "In RBI's Liquidity Adjustment Facility (LAF) corridor, which tool acts as the floor rate without collateral?",
    options: [
      "Repo Rate",
      "Marginal Standing Facility (MSF)",
      "Standing Deposit Facility (SDF)",
      "Cash Reserve Ratio (CRR)",
    ],
    correctIndex: 2,
    note: "SDF is the floor of the LAF corridor and absorbs liquidity without government securities collateral.",
  },
  {
    id: "q3",
    tag: "Sci-Tech",
    question:
      "Which human-rated launch vehicle is designated for India's Gaganyaan human spaceflight mission?",
    options: ["PSLV-XL", "SSLV", "HLVM3", "GSLV Mk-II"],
    correctIndex: 2,
    note: "Human-rated LVM3 (HLVM3) carries the Gaganyaan orbital module to Low Earth Orbit.",
  },
  {
    id: "q4",
    tag: "Environment",
    question:
      "What is India's official Net-Zero greenhouse gas emissions target year announced under Panchamrit?",
    options: ["2047", "2050", "2060", "2070"],
    correctIndex: 3,
    note: "India targets 500 GW non-fossil capacity by 2030 and Net Zero by 2070.",
  },
  {
    id: "q5",
    tag: "Awards",
    question:
      "Which Article of the Indian Constitution bars citizens from using civilian awards (like Padma awards) as prefixes or suffixes?",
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
          const parsed = JSON.parse(raw) as {
            lastDate?: string;
            streak?: number;
            lastScore?: number;
          };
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
    <SpotlightCard
      maxTilt={0}
      className="h-full rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.09)] p-6"
    >
      <div className="h-full flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
                <span className="h-7 w-7 rounded-xl bg-[#A54B22]/10 text-[#A54B22] flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </span>
                60-Second Daily 5-MCQ Drill
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Active-recall sprint to lock high-yield facts into long-term memory
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/25 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-bold">
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {streak} Day Streak
            </span>
          </div>

          {/* 5-Step Segmented Progress Bar */}
          <div className="grid grid-cols-5 gap-1.5">
            {DAILY_QUESTIONS.map((q, i) => (
              <div
                key={q.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  finished
                    ? "bg-emerald-500"
                    : i < idx
                    ? "bg-[#A54B22]"
                    : i === idx
                    ? "bg-[#14382C] dark:bg-[#E6A63A]"
                    : "bg-slate-200 dark:bg-white/10"
                }`}
              />
            ))}
          </div>
        </div>

        {finished ? (
          <div className="rounded-2xl bg-gradient-to-br from-[#14382C] to-[#A54B22] text-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-slide-up">
            <div className="flex items-center gap-3.5">
              <span className="h-12 w-12 rounded-2xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center shrink-0 shadow-md">
                <Trophy className="h-6 w-6" />
              </span>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6A63A] font-bold">
                  Today&apos;s Check-In Complete
                </span>
                <p className="text-lg font-bold">
                  Score: {score} / {DAILY_QUESTIONS.length} Correct
                </p>
                <p className="text-xs text-white/80">
                  Come back tomorrow to extend your streak to {streak + 1} days.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#14382C] px-4 py-2 text-xs font-bold hover:bg-[#E6A63A] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Practice Again
            </button>
          </div>
        ) : (
          <div key={current.id} className="space-y-3.5 animate-fade-slide-up">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full bg-[#A54B22]/10 text-[#A54B22] dark:text-[#E6A63A] px-2.5 py-0.5 font-bold">
                {current.tag}
              </span>
              <span className="font-mono font-bold text-slate-400">
                Q{idx + 1} / {DAILY_QUESTIONS.length} • Score {score}
              </span>
            </div>

            <p className="text-sm sm:text-base font-bold text-[#14382C] dark:text-white leading-snug">
              {current.question}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {current.options.map((opt, optIdx) => {
                const isAnswered = selected !== null;
                const isCorrect = optIdx === current.correctIndex;
                const isChosen = selected === optIdx;
                let cls =
                  "border-black/[0.07] dark:border-white/10 bg-[#ECE4D0] dark:bg-white/[0.04] hover:border-[#A54B22] hover:-translate-y-0.5";
                if (isAnswered) {
                  if (isCorrect)
                    cls =
                      "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200";
                  else if (isChosen)
                    cls =
                      "border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300";
                  else cls = "border-black/[0.04] dark:border-white/5 opacity-60";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelect(optIdx)}
                    className={`rounded-2xl border px-3.5 py-3 text-left text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    )}
                    {isAnswered && isChosen && !isCorrect && (
                      <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#14382C] text-white p-3.5 animate-fade-slide-up">
                <p className="text-xs text-white/90 flex-1">
                  <strong className="text-[#E6A63A]">Hook:</strong> {current.note}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-4 py-1.5 text-xs font-bold hover:bg-white transition-colors cursor-pointer shrink-0"
                >
                  {idx + 1 < DAILY_QUESTIONS.length ? "Next" : "Finish"}{" "}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </SpotlightCard>
  );
}
