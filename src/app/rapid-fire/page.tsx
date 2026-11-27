"use client";

import React, { useEffect, useState } from "react";
import { Zap, RotateCcw, Trophy } from "lucide-react";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { useLocale } from "@/i18n/LocaleContext";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function RapidFirePage() {
  const { locale } = useLocale();
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  useEffect(() => {
    if (!started || finished) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, finished]);

  const q = DEMO_QUESTIONS[idx % DEMO_QUESTIONS.length];

  const handleAnswer = (optIdx: number) => {
    const isCorrect = optIdx === q.correct_index;
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 10 + (nextCombo > 1 ? 5 : 0));
    } else {
      setCombo(0);
    }
    setIdx((i) => i + 1);
  };

  const handleStart = () => {
    setStarted(true);
    setFinished(false);
    setSecondsLeft(60);
    setIdx(0);
    setScore(0);
    setCombo(0);
  };

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="amber" className="mb-2">Exam-Night Speed Drill</Badge>
            <h1 className="font-serif text-3xl text-forest">Rapid Fire 60</h1>
            <p className="text-sm text-muted">Answer as many GK questions as you can in 60 seconds.</p>
          </div>
          {started && !finished && (
            <div className="rounded-2xl bg-forest text-gold px-4 py-2 font-mono text-xl font-bold">
              {secondsLeft}s
            </div>
          )}
        </div>

        {!started ? (
          <Card className="p-8 text-center space-y-5">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-terracotta/15 text-terracotta flex items-center justify-center">
              <Zap className="h-7 w-7" />
            </div>
            <h2 className="font-serif text-2xl text-forest">Ready for 60-Second Recall?</h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              +10 points per correct answer, +5 combo bonus for consecutive streaks. No negative marking!
            </p>
            <Button variant="primary" size="lg" onClick={handleStart}>
              <Zap className="h-4 w-4" /> Start Rapid Fire
            </Button>
          </Card>
        ) : finished ? (
          <Card className="p-8 text-center space-y-5 bg-forest text-cream border-none">
            <Trophy className="h-10 w-10 text-gold mx-auto" />
            <h2 className="font-serif text-4xl text-gold">{score} Points</h2>
            <p className="text-sm text-sage">
              You completed {idx} questions in 60 seconds!
            </p>
            <Button variant="primary" onClick={handleStart}>
              <RotateCcw className="h-4 w-4" /> Play Again
            </Button>
          </Card>
        ) : (
          <Card className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-peacock font-bold">Score: {score}</span>
              <Badge variant={combo > 1 ? "amber" : "default"}>Combo x{combo}</Badge>
            </div>

            <h2 className="font-serif text-xl text-forest">
              {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAnswer(i)}
                  className="rounded-xl border-2 border-forest/15 bg-cream p-4 text-left text-sm font-semibold text-forest hover:border-terracotta hover:bg-cream-2 transition-all cursor-pointer"
                >
                  {locale === "hi" && opt.hi ? opt.hi : opt.en}
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
