"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ExternalLink,
  ArrowLeft,
  Share2,
  Check,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type SectionScore = { score: number; total: number; correct?: number; wrong?: number };

type AttemptData = {
  id: string;
  mockTestId: string;
  testTitle: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  negativeMarking: number;
  negativeDeducted: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  sectionScores: Record<string, SectionScore>;
  submittedAt: string;
  certificateCode: string | null;
};

type ReviewItem = {
  number: number;
  id: string;
  section: string;
  text_en: string;
  options: string[];
  selectedIndex: number | null;
  correctIndex: number;
  status: "correct" | "wrong" | "skipped";
  explanation_en: string;
};

function ResultsInner() {
  const params = useParams<{ attemptId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<AttemptData | null>(null);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [filter, setFilter] = useState<"all" | "correct" | "wrong" | "skipped">("all");
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    fetch(`/api/mock-tests/attempts/${params.attemptId}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error || "Could not load your result");
        setAttempt(d.attempt);
        setReview(d.review || []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load your result"))
      .finally(() => setLoading(false));
  }, [params.attemptId]);

  const handleShareScore = () => {
    if (!attempt) return;
    const shareText = `I scored ${attempt.totalScore}/${attempt.maxScore} (${attempt.percentage}%) in the InstantKA mock test "${attempt.testTitle}"! Try it: ${window.location.origin}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your result...
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <Card className="p-8 max-w-md text-center space-y-4">
          <p className="font-serif text-xl text-forest">Result not available</p>
          <p className="text-sm text-muted">{error || "We could not find this result."}</p>
          <Link href="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
          </Link>
        </Card>
      </div>
    );
  }

  const filtered = filter === "all" ? review : review.filter((r) => r.status === filter);
  const sections = Object.entries(attempt.sectionScores || {});

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <Link href="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-forest">
          <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
        </Link>

        {/* Score Summary */}
        <Card className="p-6 sm:p-8 bg-forest text-cream border-none">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <Badge className="bg-gold/25 text-gold border border-gold/40">
                {attempt.passed ? "Passed" : "Not Passed"}
                {attempt.certificateCode ? " • Certificate Earned" : ""}
              </Badge>
              <h1 className="font-serif text-2xl sm:text-3xl text-cream">{attempt.testTitle}</h1>
              <p className="text-sm text-sage">
                Score: <strong className="text-cream text-lg">{attempt.totalScore} / {attempt.maxScore}</strong> ({attempt.percentage}%)
                {attempt.negativeDeducted > 0 ? ` • Negative marks: -${attempt.negativeDeducted}` : ""}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                <span className="rounded-xl bg-white/10 px-3 py-1.5">✅ Correct: <strong>{attempt.correctCount}</strong></span>
                <span className="rounded-xl bg-white/10 px-3 py-1.5">❌ Wrong: <strong>{attempt.wrongCount}</strong></span>
                <span className="rounded-xl bg-white/10 px-3 py-1.5">⏭ Skipped: <strong>{attempt.skippedCount}</strong></span>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              {attempt.certificateCode && (
                <a href={`/api/certificate/${attempt.certificateCode}`} target="_blank" rel="noreferrer">
                  <Button variant="primary" className="w-full">
                    <Award className="h-4 w-4" /> Download Certificate
                  </Button>
                </a>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleShareScore}
                className="w-full border-cream/30 text-cream hover:bg-white/15 hover:text-cream"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-gold" /> Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" /> Share Score
                  </>
                )}
              </Button>
              <Link href={`/mock-tests/${attempt.mockTestId}`} className="w-full">
                <Button variant="outline" size="sm" className="w-full border-cream/25 bg-white/10 text-cream hover:bg-white/20 hover:text-cream">
                  <RotateCcw className="h-3.5 w-3.5" /> Retake Test
                </Button>
              </Link>
              {attempt.certificateCode && (
                <Link href={`/verify/${attempt.certificateCode}`} className="w-full">
                  <Button variant="outline" size="sm" className="w-full border-cream/25 bg-white/10 text-cream hover:bg-white/20 hover:text-cream">
                    <ExternalLink className="h-3.5 w-3.5" /> Public Verify Link
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* Section Breakdown */}
        {sections.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {sections.map(([name, sec]) => {
              const attempted = (sec.correct || 0) + (sec.wrong || 0);
              const acc = attempted > 0 ? Math.round(((sec.correct || 0) / attempted) * 100) : 0;
              return (
                <Card key={name} className="p-5">
                  <p className="text-xs font-medium text-muted">{name}</p>
                  <p className="font-serif text-2xl text-forest mt-1.5">
                    {Math.round(Math.max(0, sec.score) * 100) / 100} / {sec.total}
                  </p>
                  <p className="text-xs text-peacock font-semibold mt-0.5">Accuracy: {acc}%</p>
                </Card>
              );
            })}
          </div>
        )}

        {/* Answer Review */}
        <Card className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-forest">Answer Review</h2>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "correct", "wrong", "skipped"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                    filter === f ? "bg-forest text-cream" : "bg-sand text-forest"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-muted">No questions in this filter.</p>
          ) : (
            filtered.map((r) => {
              const tone =
                r.status === "correct"
                  ? "border-emerald-200 bg-emerald-50/70"
                  : r.status === "wrong"
                    ? "border-rose-200 bg-rose-50/70"
                    : "border-slate-200 bg-slate-50/70";
              return (
                <div key={r.id} className={`rounded-xl border p-4 space-y-2 ${tone}`}>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {r.status === "correct" ? (
                      <span className="flex items-center gap-1.5 text-emerald-800"><CheckCircle2 className="h-4 w-4" /> Q{r.number}: Correct (+2)</span>
                    ) : r.status === "wrong" ? (
                      <span className="flex items-center gap-1.5 text-rose-800"><XCircle className="h-4 w-4" /> Q{r.number}: Wrong (-{attempt.negativeMarking})</span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-700"><MinusCircle className="h-4 w-4" /> Q{r.number}: Skipped</span>
                    )}
                    <span className="text-[11px] font-medium text-muted">• {r.section}</span>
                  </div>
                  <p className="text-sm font-medium text-forest whitespace-pre-line">{r.text_en}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {r.options.map((opt, oi) => {
                      const isCorrect = oi === r.correctIndex;
                      const isPicked = oi === r.selectedIndex;
                      return (
                        <div
                          key={oi}
                          className={`rounded-lg px-3 py-1.5 text-xs ${
                            isCorrect
                              ? "bg-emerald-600 text-white font-semibold"
                              : isPicked
                                ? "bg-rose-600 text-white font-semibold"
                                : "bg-white/70 text-forest"
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                          {isPicked ? " (Your answer)" : ""}
                        </div>
                      );
                    })}
                  </div>
                  {r.explanation_en && (
                    <p className="text-xs text-muted">
                      <strong>Explanation:</strong> {r.explanation_en}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </Card>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Loading your result...</div>}>
      <ResultsInner />
    </Suspense>
  );
}
