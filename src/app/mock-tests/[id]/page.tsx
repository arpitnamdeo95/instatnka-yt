"use client";

import React, { Suspense, useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Clock, Flag, Maximize2, Minimize2, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type RunnerQuestion = {
  id: string;
  section_name: string;
  text_en: string;
  options: Array<{ en: string }>;
};

type RunnerTest = {
  id: string;
  title: string;
  duration_min: number;
  negative_marking: number;
};

type SavedState = {
  answers: Record<string, number>;
  marked: Record<string, boolean>;
  visited: Record<string, boolean>;
  endAt: number;
  startedAt: string;
};

function MockTestRunnerInner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const storageKey = `instantka_mock_${params.id}`;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [test, setTest] = useState<RunnerTest | null>(null);
  const [questions, setQuestions] = useState<RunnerQuestion[]>([]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [endAt, setEndAt] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const submittedRef = useRef(false);

  // Load test + restore saved progress (refresh-safe)
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/mock-tests/${params.id}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (cancelled) return;
        if (!ok) throw new Error(d.error || "Could not load this mock test");
        const t: RunnerTest = d.mockTest;
        const qs: RunnerQuestion[] = d.questions || [];
        if (qs.length === 0) throw new Error("This mock test has no questions yet.");

        let saved: SavedState | null = null;
        try {
          const raw = localStorage.getItem(storageKey);
          if (raw) saved = JSON.parse(raw) as SavedState;
        } catch {
          saved = null;
        }

        const now = Date.now();
        if (saved && saved.endAt && saved.endAt > now) {
          setAnswers(saved.answers || {});
          setMarked(saved.marked || {});
          setVisited({ ...(saved.visited || {}), [qs[0].id]: true });
          setEndAt(saved.endAt);
          setStartedAt(saved.startedAt || new Date(now).toISOString());
          setSecondsLeft(Math.max(0, Math.floor((saved.endAt - now) / 1000)));
        } else {
          const freshEnd = now + t.duration_min * 60 * 1000;
          setVisited({ [qs[0].id]: true });
          setEndAt(freshEnd);
          setStartedAt(new Date(now).toISOString());
          setSecondsLeft(t.duration_min * 60);
        }
        setTest(t);
        setQuestions(qs);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Could not load this mock test");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id, storageKey]);

  // Persist progress
  useEffect(() => {
    if (!endAt || submittedRef.current) return;
    try {
      const state: SavedState = { answers, marked, visited, endAt, startedAt };
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [answers, marked, visited, endAt, startedAt, storageKey]);

  const goTo = (idx: number) => {
    const qId = questions[idx]?.id;
    if (qId) setVisited((prev) => (prev[qId] ? prev : { ...prev, [qId]: true }));
    setCurrentIdx(idx);
  };

  const handleSubmitTest = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/mock-tests/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mockTestId: params.id, answers, startedAt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.attemptId) throw new Error(data.error || "Could not submit your test");
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      router.push(`/results/${data.attemptId}`);
    } catch (e) {
      submittedRef.current = false;
      setSubmitting(false);
      setSubmitError(e instanceof Error ? e.message : "Could not submit your test. Please try again.");
    }
  }, [answers, params.id, router, startedAt, storageKey]);

  // Countdown timer with auto-submit
  useEffect(() => {
    if (!endAt) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        handleSubmitTest();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [endAt, handleSubmitTest]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading mock test...
      </div>
    );
  }

  if (loadError || !test || questions.length === 0) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <Card className="p-8 max-w-md text-center space-y-4">
          <p className="font-serif text-xl text-forest">Mock test unavailable</p>
          <p className="text-sm text-muted">{loadError || "This mock test could not be loaded."}</p>
          <Link href="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A54B22] hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
          </Link>
        </Card>
      </div>
    );
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const q = questions[currentIdx];

  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const markedCount = questions.filter((item) => marked[item.id]).length;
  const notAnsweredCount = questions.filter(
    (item) => visited[item.id] && answers[item.id] === undefined && !marked[item.id]
  ).length;
  const notVisitedCount = questions.length - answeredCount - markedCount - notAnsweredCount;
  const isLowTime = secondsLeft <= 60;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="sticky top-0 z-30 bg-forest text-cream px-4 py-3 flex items-center justify-between shadow-md border-b border-cream/10 gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gold truncate">{test.title}</p>
          <p className="font-serif text-base sm:text-lg text-cream truncate">Section: {q.section_name}</p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-xl bg-white/10 text-cream hover:bg-white/20 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <div
            className={`flex items-center gap-1.5 rounded-xl bg-white/10 border px-3 py-1.5 font-mono text-sm font-bold ${
              isLowTime ? "border-rose-400 text-rose-300 animate-pulse" : "border-gold/30 text-gold"
            }`}
          >
            <Clock className="h-4 w-4" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <Button variant="primary" size="sm" isLoading={submitting} onClick={() => setConfirmSubmit(true)}>
            Submit
          </Button>
        </div>
      </div>

      {confirmSubmit && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="p-6 max-w-sm w-full space-y-4">
            <p className="font-serif text-xl text-forest">Submit your test?</p>
            <p className="text-sm text-muted">
              Answered <strong>{answeredCount}</strong> of {questions.length}. You cannot change answers after submitting.
            </p>
            {submitError && <p className="text-sm text-terracotta font-semibold">{submitError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmSubmit(false)} disabled={submitting}>
                Keep Going
              </Button>
              <Button variant="primary" size="sm" isLoading={submitting} onClick={handleSubmitTest}>
                Yes, Submit
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="mx-auto max-w-7xl w-full flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-4 sm:p-6">
        <div className="lg:col-span-3 space-y-4">
          {submitError && !confirmSubmit && (
            <Card className="p-4 text-sm text-terracotta font-semibold">{submitError}</Card>
          )}
          <Card className="p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <span className="font-semibold text-peacock text-sm">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs font-mono text-muted">
                +2.0 Correct / -{test.negative_marking.toFixed(2)} Wrong
              </span>
            </div>

            <h2 className="font-serif text-xl text-forest leading-snug whitespace-pre-line">{q.text_en}</h2>

            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                const isSelected = answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: idx }))}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-medium transition-all cursor-pointer ${
                      isSelected ? "border-peacock bg-peacock/10 text-forest" : "border-forest/15 hover:border-peacock/50 bg-cream"
                    }`}
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected ? "bg-peacock text-cream-2" : "bg-sand text-forest"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-forest/10">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setMarked((p) => ({ ...p, [q.id]: !p[q.id] }))}>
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
                <Button variant="outline" size="sm" disabled={currentIdx === 0} onClick={() => goTo(Math.max(0, currentIdx - 1))}>
                  Previous
                </Button>
                {currentIdx < questions.length - 1 ? (
                  <Button variant="primary" size="sm" onClick={() => goTo(currentIdx + 1)}>
                    Save &amp; Next
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" onClick={() => setConfirmSubmit(true)}>
                    Finish Test
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Question Palette */}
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

              let bg = "bg-sand text-forest/70";
              if (isMarked && isAnswered) bg = "bg-plum text-white";
              else if (isMarked) bg = "bg-gold text-forest";
              else if (isAnswered) bg = "bg-emerald-600 text-white";
              else if (isVisited) bg = "bg-terracotta text-white";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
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

          <Button variant="teal" className="w-full" isLoading={submitting} onClick={() => setConfirmSubmit(true)}>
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
