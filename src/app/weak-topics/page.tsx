"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowLeft, CheckCircle2, XCircle, RotateCcw, Download } from "lucide-react";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { useLocale } from "@/i18n/LocaleContext";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

export default function WeakTopicsPage() {
  const { locale } = useLocale();
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);

  const weakTopics = [
    { topic: "National Appointments", mistakes: 14, total: 30, accuracy: 53, slug: "appointments" },
    { topic: "Govt Schemes 2026", mistakes: 9, total: 20, accuracy: 55, slug: "schemes" },
    { topic: "Awards & Honours", mistakes: 5, total: 25, accuracy: 80, slug: "awards" },
  ];

  const fixQuestions = DEMO_QUESTIONS.slice(0, 3);
  const currentQ = fixQuestions[qIdx];
  const chosen = currentQ ? answers[currentQ.id] : undefined;
  const isAnswered = chosen !== undefined;

  const startFixQuiz = (topicName: string) => {
    setActiveTopic(topicName);
    setQIdx(0);
    setAnswers({});
    setDone(false);
  };

  const handleExportMistakes = () => {
    const lines = [
      "InstantKA — Mistake Notebook & Weak Topic Summary",
      "================================================",
      ...weakTopics.map(
        (t) => `• ${t.topic}: ${t.accuracy}% Accuracy (${t.mistakes}/${t.total} mistakes)`
      ),
      "",
      "Recommended Action: Revise 5-Box Leitner Flashcards & launch 1-Click Fix Quiz.",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka-mistake-notebook.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <StudentDockShell pageTitle="Weak & Strong Analysis" backHref="/dashboard" backLabel="Dashboard">
    <PremiumFeatureGate
      featureName="Weak Topic Diagnostics"
      description="See exactly which Current Affairs topics you make the most mistakes on and run 1-Click Fix Quizzes."
    >
      <div className="mx-auto max-w-4xl space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-terracotta/15 text-terracotta flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl text-forest">
                Weak Topic Diagnostics
              </h1>
              <p className="text-sm text-muted">
                Topics where you made the most mistakes across quizzes and mock tests.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleExportMistakes}>
            <Download className="h-4 w-4" /> Export Mistake Notebook
          </Button>
        </div>

        {activeTopic ? (
          <Card className="p-6 space-y-5 border-2 border-peacock/30">
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="violet">Fix Weak Topic Mode</Badge>
                <h2 className="font-serif text-xl text-forest mt-1">{activeTopic}</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setActiveTopic(null)}>
                Exit Quiz
              </Button>
            </div>

            {done ? (
              <div className="text-center py-6 space-y-4">
                <p className="font-serif text-3xl text-forest">
                  {fixQuestions.reduce((acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0), 0)} / {fixQuestions.length} Correct
                </p>
                <p className="text-sm text-muted">
                  Nice recovery! Keep revising {activeTopic} to push accuracy above 85%.
                </p>
                <div className="flex justify-center gap-3">
                  <Button variant="primary" onClick={() => startFixQuiz(activeTopic)}>
                    <RotateCcw className="h-4 w-4" /> Retry Drill
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTopic(null)}>
                    Back to Report
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs font-mono text-muted">
                  Drill Question {qIdx + 1} of {fixQuestions.length}
                </p>
                <h3 className="font-serif text-lg text-forest">
                  {locale === "hi" && currentQ.text_hi ? currentQ.text_hi : currentQ.text_en}
                </h3>
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const selected = chosen === idx;
                    const correct = idx === currentQ.correct_index;
                    let cls = "border-forest/15 bg-cream hover:border-peacock/50";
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
                          if (!isAnswered) setAnswers((p) => ({ ...p, [currentQ.id]: idx }));
                        }}
                        className={`w-full flex items-center justify-between rounded-xl border-2 p-3.5 text-left text-sm font-medium cursor-pointer ${cls}`}
                      >
                        <span>{locale === "hi" && opt.hi ? opt.hi : opt.en}</span>
                        {isAnswered && correct && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {isAnswered && selected && !correct && <XCircle className="h-4 w-4 text-red-500" />}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end">
                  {qIdx < fixQuestions.length - 1 ? (
                    <Button variant="primary" size="sm" onClick={() => setQIdx((i) => i + 1)}>
                      Next Question <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button variant="teal" size="sm" onClick={() => setDone(true)}>
                      Finish Drill
                    </Button>
                  )}
                </div>
              </>
            )}
          </Card>
        ) : (
          <div className="space-y-4">
            {weakTopics.map((item) => (
              <Card key={item.slug} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-lg text-forest">{item.topic}</h2>
                    <Badge variant={item.accuracy < 60 ? "danger" : "amber"}>
                      {item.accuracy}% Accuracy
                    </Badge>
                  </div>
                  <p className="text-xs text-muted">
                    {item.mistakes} mistakes out of {item.total} attempted questions
                  </p>
                  <div className="h-2 w-full max-w-xs rounded-full bg-sand overflow-hidden">
                    <div
                      className={`h-full ${item.accuracy < 60 ? "bg-terracotta" : "bg-gold"}`}
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>

                <Button variant="primary" size="sm" onClick={() => startFixQuiz(item.topic)}>
                  1-Click Fix Quiz
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PremiumFeatureGate>
    </StudentDockShell>
  );
}
