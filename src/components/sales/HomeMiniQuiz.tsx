"use client";

import React, { useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Zap,
} from "lucide-react";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface QuizQuestion {
  id: string;
  tag: string;
  question: string;
  options: string[];
  correctIdx: number;
  hook: string;
}

const MINI_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    tag: "Polity • High Yield",
    question:
      "Which Article of the Indian Constitution establishes the Election Commission of India?",
    options: ["Article 280", "Article 324", "Article 356", "Article 368"],
    correctIdx: 1,
    hook: "3-2-4 = 3 Commissioners, 24×7 Free & Fair Elections (Part XV).",
  },
  {
    id: "q2",
    tag: "ISRO • Space 2026",
    question:
      "India's solar observatory Aditya-L1 is stationed at which Sun–Earth Lagrange Point?",
    options: ["Lagrange Point L2", "Lagrange Point L4", "Lagrange Point L1", "Geostationary Orbit"],
    correctIdx: 2,
    hook: "Aditya = Sun • L1 = First uninterrupted Sun-facing parking spot (~1.5M km away).",
  },
  {
    id: "q3",
    tag: "Union Budget & Schemes",
    question:
      "Under PM Surya Ghar: Muft Bijli Yojana, how many free units of electricity per month are targeted?",
    options: ["100 units", "200 units", "300 units", "500 units"],
    correctIdx: 2,
    hook: "PM Surya Ghar targets 1 Crore homes with up to 300 free units/month.",
  },
];

export function HomeMiniQuiz({ onEnrollClick }: { onEnrollClick: () => void }) {
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = MINI_QUESTIONS[qIdx];

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.correctIdx) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < MINI_QUESTIONS.length) {
      setQIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setQIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="rounded-[32px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-10 shadow-[0_18px_50px_-20px_rgba(20, 56, 44,0.14)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-5 space-y-4">
          <Badge variant="amber">
            <Zap className="h-3.5 w-3.5" /> 30-Second Live Challenge
          </Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white leading-tight">
            Test Your 2026 Current Affairs Recall Right Now
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Try 3 real exam-style MCQs. Notice how every single answer unlocks a crisp 1-line{" "}
            <strong className="text-[#14382C] dark:text-white">Memory Hook</strong>—the exact active-recall engine waiting inside your student dashboard.
          </p>

          {/* Progress Dots */}
          <div className="flex items-center gap-2 pt-2">
            {MINI_QUESTIONS.map((q, i) => (
              <div
                key={q.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  finished
                    ? "w-10 bg-emerald-500"
                    : i < qIdx
                    ? "w-8 bg-[#A54B22]"
                    : i === qIdx
                    ? "w-12 bg-[#14382C] dark:bg-[#E6A63A]"
                    : "w-6 bg-slate-200 dark:bg-white/10"
                }`}
              />
            ))}
            <span className="ml-2 text-xs font-mono font-bold text-slate-500">
              {finished ? "Completed" : `Q${qIdx + 1} / ${MINI_QUESTIONS.length}`}
            </span>
          </div>
        </div>

        {/* Right Interactive 3D Quiz Card */}
        <div className="lg:col-span-7">
          <Tilt3DCard
            maxTilt={4}
            className="rounded-[26px] bg-[#ECE4D0] dark:bg-[#0E1C17] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-7"
          >
            {finished ? (
              <div className="text-center py-4 space-y-5 animate-fade-slide-up">
                <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-[#A54B22] to-[#14382C] text-[#E6A63A] flex items-center justify-center shadow-lg">
                  <Trophy className="h-8 w-8" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A54B22]">
                    Your Instant Score
                  </p>
                  <h3 className="font-serif text-3xl font-bold text-[#14382C] dark:text-white">
                    {score} / {MINI_QUESTIONS.length} Correct
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    {score === MINI_QUESTIONS.length
                      ? "Sharp exam instincts! Lock in all 12 months of 2026 Current Affairs with paired Slide E-Books & Daily 5-MCQ drills."
                      : "Great warm-up! Our 15-min visual lessons and Memory Hooks help turn tricky facts into effortless exam marks."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Button variant="primary" size="md" onClick={onEnrollClick}>
                    Unlock Full Course &amp; Daily Drills <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="md" onClick={handleReset}>
                    <RotateCcw className="h-3.5 w-3.5" /> Try Again
                  </Button>
                </div>
              </div>
            ) : (
              <div key={current.id} className="space-y-4 animate-fade-slide-up">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#A54B22]/10 text-[#A54B22] dark:text-[#E6A63A] px-3 py-1 text-[11px] font-bold">
                    {current.tag}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    Score: {score}
                  </span>
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#14382C] dark:text-white leading-snug">
                  {current.question}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {current.options.map((opt, idx) => {
                    const isPicked = selected === idx;
                    const isCorrect = idx === current.correctIdx;
                    let btnStyle =
                      "bg-white dark:bg-[#142620] border-black/[0.07] dark:border-white/[0.08] text-[#181A1F] dark:text-slate-200 hover:border-[#A54B22] hover:-translate-y-0.5";
                    if (selected !== null) {
                      if (isCorrect) {
                        btnStyle =
                          "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300";
                      } else if (isPicked) {
                        btnStyle =
                          "bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-300";
                      } else {
                        btnStyle =
                          "bg-white/60 dark:bg-[#142620]/60 border-black/[0.05] dark:border-white/[0.05] text-slate-400 opacity-65";
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={selected !== null}
                        onClick={() => handleSelect(idx)}
                        className={`rounded-2xl border p-3.5 text-left text-xs sm:text-sm font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {selected !== null && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        )}
                        {selected !== null && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div className="rounded-2xl bg-[#14382C] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-slide-up">
                    <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <Sparkles className="h-4 w-4 text-[#E6A63A] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#E6A63A]">Memory Hook:</strong> {current.hook}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleNext}
                      className="bg-[#E6A63A] text-[#14382C] hover:bg-white border-none shrink-0"
                    >
                      {qIdx + 1 < MINI_QUESTIONS.length ? "Next Question" : "See Result"}{" "}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Tilt3DCard>
        </div>
      </div>
    </div>
  );
}
