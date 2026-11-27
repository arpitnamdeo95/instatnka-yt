"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, Flag, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function MockTestRunnerInner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale } = useLocale();
  const questions = DEMO_QUESTIONS;
  const storageKey = `instantka_mock_${params.id}`;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [submitting, setSubmitting] = useState(false);

  // Restore saved state on mount (refresh-safe)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.answers) setAnswers(parsed.answers);
          if (parsed.marked) setMarked(parsed.marked);
          if (parsed.endAt) {
            const remaining = Math.max(0, Math.floor((parsed.endAt - Date.now()) / 1000));
            setSecondsLeft(remaining);
          }
        } else {
          const endAt = Date.now() + 30 * 60 * 1000;
          localStorage.setItem(storageKey, JSON.stringify({ answers: {}, marked: {}, endAt }));
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  // Persist answers & marked state
  useEffect(() => {
    try {
      const existing = localStorage.getItem(storageKey);
      const parsed = existing ? JSON.parse(existing) : { endAt: Date.now() + 30 * 60 * 1000 };
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...parsed, answers, marked })
      );
    } catch {
      // Ignore storage errors
    }
  }, [answers, marked, storageKey]);

  const handleSubmitTest = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      localStorage.removeItem(storageKey);
      const res = await fetch("/api/mock-tests/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mockTestId: params.id, answers }),
      });
      const data = await res.json();
      router.push(`/results/${data.attemptId || "demo-attempt-1"}`);
    } catch {
      router.push("/results/demo-attempt-1");
    }
  }, [answers, params.id, router, storageKey, submitting]);

  // Countdown timer with auto-submit
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleSubmitTest]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const q = questions[currentIdx];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="sticky top-0 z-30 bg-[#0A1128] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div>
          <p className="text-xs text-slate-300">SSC CGL Mock Test #1</p>
          <p className="font-display font-bold text-sm sm:text-base">
            Section: Current Affairs & GK
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-mono text-sm font-bold text-amber-300">
            <Clock className="h-4 w-4" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <Button variant="teal" size="sm" isLoading={submitting} onClick={handleSubmitTest}>
            Submit Test
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl w-full flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-4 sm:p-6">
        <div className="lg:col-span-3 space-y-4">
          <Card className="p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-indigo-600 text-sm">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs text-slate-500">+2.0 / -0.50</span>
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
            </h2>

            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                const isSelected = answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: idx }))}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                        : "border-slate-200 hover:border-indigo-300 bg-white"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{locale === "hi" && opt.hi ? opt.hi : opt.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMarked((p) => ({ ...p, [q.id]: !p[q.id] }))}
                >
                  <Flag className="h-4 w-4 text-amber-500" />
                  {marked[q.id] ? "Unmark" : "Mark for Review"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const copy = { ...answers };
                    delete copy[q.id];
                    setAnswers(copy);
                  }}
                >
                  Clear
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                >
                  Save & Next
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-5 h-fit space-y-4">
          <h3 className="font-display font-bold text-slate-900">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const isAnswered = answers[item.id] !== undefined;
              const isMarked = marked[item.id];
              let bg = "bg-slate-100 text-slate-700";
              if (isMarked) bg = "bg-amber-400 text-amber-950";
              else if (isAnswered) bg = "bg-emerald-500 text-white";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-lg font-bold text-xs cursor-pointer transition-transform ${bg} ${
                    currentIdx === idx ? "ring-2 ring-indigo-600 ring-offset-1" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-emerald-500 inline-block" /> Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-amber-400 inline-block" /> Marked for Review
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-slate-200 inline-block" /> Not Visited
            </div>
          </div>

          <Button
            variant="teal"
            className="w-full"
            isLoading={submitting}
            onClick={handleSubmitTest}
          >
            <CheckCircle2 className="h-4 w-4" />
            Finish & Submit
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default function MockTestRunnerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading exam runner...</div>}>
      <MockTestRunnerInner />
    </Suspense>
  );
}
