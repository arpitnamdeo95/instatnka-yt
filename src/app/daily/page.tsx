"use client";

import React, { useState } from "react";
import { Flame, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function DailyQuizPage() {
  const { locale, t } = useLocale();
  const questions = DEMO_QUESTIONS;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [streak, setStreak] = useState(4);

  const q = questions[currentIdx];
  const chosen = answers[q.id];
  const isAnswered = chosen !== undefined;

  const score = questions.reduce(
    (acc, item) => acc + (answers[item.id] === item.correct_index ? 1 : 0),
    0
  );

  const handleFinish = async () => {
    setFinished(true);
    setStreak((s) => s + 1);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      const res = await fetch("/api/learning/daily-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score, total: questions.length }),
      }).catch(() => null);
      if (res?.ok) {
        const data = await res.json();
        if (typeof data.streak === "number") setStreak(data.streak);
      }
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t("common.dailyQuiz")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            10 fresh questions daily at 12:00 AM IST
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-orange-50 border border-orange-200 px-4 py-2">
          <Flame className="h-5 w-5 text-orange-500" />
          <div>
            <p className="text-[11px] font-medium text-orange-800 leading-none">IST Streak</p>
            <p className="font-display text-lg font-bold text-orange-950 leading-tight">
              {streak} Days
            </p>
          </div>
        </div>
      </div>

      {finished ? (
        <Card className="p-8 text-center space-y-5">
          <Badge variant="teal">Completed Today&apos;s Dose!</Badge>
          <h2 className="font-display text-4xl font-extrabold text-slate-900">
            {score} / {questions.length}
          </h2>
          <p className="text-sm text-slate-600">
            Great job! Your IST streak is now <strong>{streak} days</strong>.
          </p>
          <Button variant="primary" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
            {t("quiz.retry")}
          </Button>
        </Card>
      ) : (
        <Card className="p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              {t("quiz.question")} {currentIdx + 1} {t("quiz.of")} {questions.length}
            </span>
            <div className="h-2 w-32 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#6366F1] transition-all"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <h2 className="font-semibold text-lg text-slate-900">
            {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = chosen === idx;
              const correct = idx === q.correct_index;
              let cls = "border-slate-200 hover:border-indigo-300 bg-white";
              if (isAnswered) {
                if (correct) cls = "border-emerald-500 bg-emerald-50 text-emerald-900";
                else if (selected) cls = "border-red-400 bg-red-50 text-red-900";
                else cls = "border-slate-200 opacity-60";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!isAnswered) setAnswers((p) => ({ ...p, [q.id]: idx }));
                  }}
                  className={`w-full flex items-center justify-between rounded-xl border-2 p-3.5 text-left text-sm font-medium transition-all cursor-pointer ${cls}`}
                >
                  <span>{locale === "hi" && opt.hi ? opt.hi : opt.en}</span>
                  {isAnswered && correct && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {isAnswered && selected && !correct && <XCircle className="h-4 w-4 text-red-500" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950">
              <strong className="block mb-1">{t("quiz.explanation")}:</strong>
              {locale === "hi" && q.explanation_hi ? q.explanation_hi : q.explanation_en}
            </div>
          )}

          <div className="flex justify-between pt-2">
            <Button
              variant="outline"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              {t("quiz.prev")}
            </Button>

            {currentIdx < questions.length - 1 ? (
              <Button variant="primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                {t("quiz.next")}
              </Button>
            ) : (
              <Button variant="teal" onClick={handleFinish}>
                {t("quiz.submit")}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
