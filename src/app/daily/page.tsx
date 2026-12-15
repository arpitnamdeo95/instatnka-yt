"use client";

import React, { useState } from "react";
import { Flame, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SpeakButton } from "@/components/ui/SpeakButton";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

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
    <StudentDockShell pageTitle="Daily 5-MCQ Quiz" backHref="/dashboard" backLabel="Dashboard">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-forest">
              {t("common.dailyQuiz")}
            </h1>
            <p className="text-xs sm:text-sm text-muted">
              10 fresh questions daily at 12:00 AM IST
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-gold/15 border border-gold/40 px-4 py-2">
            <Flame className="h-5 w-5 text-terracotta" />
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-forest/70 leading-none">
                IST Streak
              </p>
              <p className="font-serif text-lg text-forest leading-tight">
                {streak} Days
              </p>
            </div>
          </div>
        </div>

        {finished ? (
          <Card className="p-8 text-center space-y-5">
            <Badge variant="teal">Completed Today&apos;s Dose!</Badge>
            <h2 className="font-serif text-4xl text-forest">
              {score} / {questions.length}
            </h2>
            <p className="text-sm text-muted">
              Great job! Your IST streak is now <strong className="text-forest">{streak} days</strong>.
            </p>
            <Button variant="primary" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              {t("quiz.retry")}
            </Button>
          </Card>
        ) : (
          <Card className="p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between text-xs font-semibold text-muted">
              <span>
                {t("quiz.question")} {currentIdx + 1} {t("quiz.of")} {questions.length}
              </span>
              <div className="h-2 w-32 rounded-full bg-sand overflow-hidden">
                <div
                  className="h-full bg-terracotta transition-all"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-xl text-forest leading-snug">
                {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
              </h2>
              <SpeakButton
                text={locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
                lang={locale}
                className="shrink-0"
              />
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const selected = chosen === idx;
                const correct = idx === q.correct_index;
                let cls = "border-forest/15 hover:border-peacock/50 bg-cream";
                if (isAnswered) {
                  if (correct) cls = "border-emerald-600 bg-emerald-50 text-emerald-950";
                  else if (selected) cls = "border-red-500 bg-red-50 text-red-950";
                  else cls = "border-forest/10 opacity-60";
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
              <div className="rounded-xl bg-peacock/10 border border-peacock/20 p-4 text-sm text-forest">
                <strong className="block mb-1 text-peacock">{t("quiz.explanation")}:</strong>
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
    </StudentDockShell>
  );
}
