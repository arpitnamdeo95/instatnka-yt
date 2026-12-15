"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Award, AlertCircle, ArrowRight, ArrowLeft, ListChecks, Loader2, History } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

type MockItem = {
  id: string;
  title: string;
  duration: number;
  questions: number;
  negative: string;
  passMark: string;
  sections: string[];
};

type AttemptItem = {
  id: string;
  mock_test_id: string;
  total_score: number;
  passed: boolean;
  submitted_at: string;
};

export default function MockTestsPage() {
  const [loading, setLoading] = useState(true);
  const [mocks, setMocks] = useState<MockItem[]>([]);
  const [attempts, setAttempts] = useState<AttemptItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/mock-tests")
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error || "Could not load mock tests");
        setMocks(d.mockTests || []);
        setAttempts(d.recentAttempts || []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load mock tests"))
      .finally(() => setLoading(false));
  }, []);

  const titleFor = (id: string) => mocks.find((m) => m.id === id)?.title || "Mock Test";

  return (
    <StudentDockShell pageTitle="Full-Length Mock Tests" backHref="/dashboard" backLabel="Dashboard">
    <PremiumFeatureGate
      featureName="Full-Length Timed Mock Tests"
      description="Attempt SSC, Railway & UPSC pattern timed mock tests with negative marking, section-wise scores, answer review, and result history."
    >
      <div className="mx-auto max-w-5xl space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>

          <div>
            <Badge variant="violet" className="mb-2">Real Exam Interface</Badge>
            <h1 className="font-serif text-2xl sm:text-4xl text-forest">Full-Length Mock Tests</h1>
            <p className="text-sm text-muted mt-1">
              Real SSC &amp; Railway exam interface with timer, negative marking, question palette, and answer review.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-sm text-muted gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading mock tests...
            </div>
          ) : error ? (
            <Card className="p-6 text-sm text-terracotta">{error}</Card>
          ) : mocks.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <ListChecks className="h-10 w-10 text-peacock mx-auto" />
              <p className="font-serif text-xl text-forest">New mock tests are coming soon</p>
              <p className="text-sm text-muted">Our team is preparing exam-pattern tests. Check back shortly!</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mocks.map((mock) => (
                <Card key={mock.id} hover className="p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="teal">SSC / Railway Pattern</Badge>
                      <span className="text-xs font-semibold text-peacock flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-gold" /> Certificate ≥ {mock.passMark}
                      </span>
                    </div>
                    <h2 className="font-serif text-xl text-forest">{mock.title}</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {mock.sections.map((s) => (
                        <span key={s} className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-forest">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-forest/10">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-peacock" /> {mock.duration} mins
                      </span>
                      <span>{mock.questions} Questions</span>
                      <span className="flex items-center gap-1 text-terracotta font-semibold">
                        <AlertCircle className="h-3.5 w-3.5" /> -{mock.negative} Neg
                      </span>
                    </div>
                    <Link href={`/mock-tests/${mock.id}`} className="block">
                      <Button variant="primary" className="w-full">
                        Start Mock Test
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {attempts.length > 0 && (
            <Card className="p-6 space-y-3">
              <h2 className="font-serif text-xl text-forest flex items-center gap-2">
                <History className="h-5 w-5 text-peacock" /> Your Recent Results
              </h2>
              <div className="divide-y divide-forest/10">
                {attempts.map((a) => (
                  <Link
                    key={a.id}
                    href={`/results/${a.id}`}
                    className="flex items-center justify-between py-3 text-sm hover:bg-sand/40 rounded-lg px-2"
                  >
                    <div>
                      <p className="font-semibold text-forest">{titleFor(a.mock_test_id)}</p>
                      <p className="text-xs text-muted">{new Date(a.submitted_at).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-forest">{a.total_score}</span>
                      <Badge variant={a.passed ? "success" : "amber"}>{a.passed ? "Passed" : "Try Again"}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          )}
      </div>
    </PremiumFeatureGate>
    </StudentDockShell>
  );
}
