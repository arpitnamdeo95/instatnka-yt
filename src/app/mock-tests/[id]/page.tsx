"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, Flag, Maximize2, Minimize2 } from "lucide-react";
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
  const [visited, setVisited] = useState<Record<string, boolean>>({
    [DEMO_QUESTIONS[0]?.id ?? "q1"]: true,
  });
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Restore saved state on mount (refresh-safe)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.answers) setAnswers(parsed.answers);
          if (parsed.marked) setMarked(parsed.marked);
          if (parsed.visited) setVisited(parsed.visited);
          if (parsed.endAt) {
            const remaining = Math.max(0, Math.floor((parsed.endAt - Date.now()) / 1000));
            setSecondsLeft(remaining);
          }
        } else {
          const endAt = Date.now() + 30 * 60 * 1000;
          localStorage.setItem(
            storageKey,
            JSON.stringify({ answers: {}, marked: {}, visited: { [DEMO_QUESTIONS[0]?.id ?? "q1"]: true }, endAt })
          );
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  // Mark current question as visited
  useEffect(() => {
    const qId = questions[currentIdx]?.id;
    if (!qId) return;
    const raf = requestAnimationFrame(() => {
      setVisited((prev) => (prev[qId] ? prev : { ...prev, [qId]: true }));
    });
    return () => cancelAnimationFrame(raf);
  }, [currentIdx, questions]);

  // Persist answers, marked, and visited state
  useEffect(() => {
    try {
      const existing = localStorage.getItem(storageKey);
      const parsed = existing ? JSON.parse(existing) : { endAt: Date.now() + 30 * 60 * 1000 };
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...parsed, answers, marked, visited })
      );
    } catch {
      // Ignore storage errors
    }
  }, [answers, marked, visited, storageKey]);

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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const q = questions[currentIdx];

  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const markedCount = questions.filter((item) => marked[item.id]).length;
  const notAnsweredCount = questions.filter(
    (item) => visited[item.id] && answers[item.id] === undefined && !marked[item.id]
  ).length;
  const notVisitedCount = questions.length - answeredCount - markedCount - notAnsweredCount;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="sticky top-0 z-30 bg-forest text-cream px-4 py-3 flex items-center justify-between shadow-md border-b border-cream/10">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-gold">
            SSC / Railway Exam Mode
          </p>
          <p className="font-serif text-base sm:text-lg text-cream">
            Section: Current Affairs & GK
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-xl bg-white/10 text-cream hover:bg-white/20 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 border border-gold/30 px-3 py-1.5 font-mono text-sm font-bold text-gold">
            <Clock className="h-4 w-4" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <Button variant="primary" size="sm" isLoading={submitting} onClick={handleSubmitTest}>
            Submit Test
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl w-full flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-4 sm:p-6">
        <div className="lg:col-span-3 space-y-4">
          <Card className="p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <span className="font-semibold text-peacock text-sm">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs font-mono text-muted">
                +2.0 Correct / -0.50 Negative
              </span>
            </div>

            <h2 className="font-serif text-xl text-forest leading-snug">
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
                        ? "border-peacock bg-peacock/10 text-forest"
                        : "border-forest/15 hover:border-peacock/50 bg-cream"
                    }`}
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? "bg-peacock text-cream-2"
                          : "bg-sand text-forest"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{locale === "hi" && opt.hi ? opt.hi : opt.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-forest/10">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMarked((p) => ({ ...p, [q.id]: !p[q.id] }))}
                >
                  <Flag className="h-4 w-4 text-gold" />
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

        {/* TCS iON-style Question Palette */}
        <Card className="p-5 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg text-forest">Question Palette</h3>
            <span className="text-xs font-mono text-muted">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const isAnswered = answers[item.id] !== undefined;
              const isMarked = marked[item.id];
              const isVisited = visited[item.id];

              let bg = "bg-sand text-forest/70"; // Not Visited
              if (isMarked && isAnswered) {
                bg = "bg-plum text-white"; // Answered & Marked for Review
              } else if (isMarked) {
                bg = "bg-gold text-forest"; // Marked for Review
              } else if (isAnswered) {
                bg = "bg-emerald-600 text-white"; // Answered
              } else if (isVisited) {
                bg = "bg-terracotta text-white"; // Visited but Not Answered
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-xl font-bold text-xs cursor-pointer transition-transform ${bg} ${
                    currentIdx === idx ? "ring-2 ring-forest ring-offset-2" : ""
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-forest/10 text-[11px] text-muted">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-600 inline-block shrink-0" />
              Answered ({answeredCount})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-terracotta inline-block shrink-0" />
              Not Answered ({notAnsweredCount})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-gold inline-block shrink-0" />
              Marked ({markedCount})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-sand border border-forest/15 inline-block shrink-0" />
              Not Visited ({Math.max(0, notVisitedCount)})
            </div>
          </div>

          <Button
            variant="teal"
            className="w-full"
            isLoading={submitting}
            onClick={handleSubmitTest}
          >
            Submit Full Test
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default function MockTestRunnerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Loading mock test...</div>}>
      <MockTestRunnerInner />
    </Suspense>
  );
}
