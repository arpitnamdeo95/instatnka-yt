"use client";

import React, { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { Swords, Copy, Check, Trophy } from "lucide-react";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { useLocale } from "@/i18n/LocaleContext";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function ChallengeInner() {
  const params = useParams<{ id: string }>();
  const { locale } = useLocale();
  const questions = DEMO_QUESTIONS.slice(0, 5);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const q = questions[idx];
  const challengerScore = 3;

  const handlePick = (optIdx: number) => {
    if (optIdx === q.correct_index) setScore((s) => s + 1);
    if (idx < questions.length - 1) setIdx((i) => i + 1);
    else setDone(true);
  };

  const copyChallenge = () => {
    navigator.clipboard.writeText(
      `I scored ${score}/${questions.length} in InstantKA 1v1 GK Duel! Beat my score: ${window.location.href}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="violet" className="mb-2">
              <Swords className="h-3 w-3" /> 1v1 Friend Duel
            </Badge>
            <h1 className="font-serif text-3xl text-forest">GK Challenge #{params.id}</h1>
            <p className="text-xs text-muted">Challenger Target: {challengerScore} / {questions.length}</p>
          </div>
          <Button variant="outline" size="sm" onClick={copyChallenge}>
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Invite Friend"}
          </Button>
        </div>

        {done ? (
          <Card className="p-8 text-center space-y-4 bg-forest text-cream border-none">
            <Trophy className="h-10 w-10 text-gold mx-auto" />
            <h2 className="font-serif text-3xl text-gold">
              You Scored {score} / {questions.length}
            </h2>
            <p className="text-sm text-sage">
              {score > challengerScore
                ? "Victory! You beat the challenger's score!"
                : score === challengerScore
                ? "It's a tie! Rematch?"
                : "Close match! Share a new duel link to rematch."}
            </p>
            <Button variant="primary" onClick={copyChallenge}>
              Share Result Link
            </Button>
          </Card>
        ) : (
          <Card className="p-6 space-y-5">
            <p className="text-xs font-mono text-peacock font-bold">
              Duel Question {idx + 1} of {questions.length}
            </p>
            <h2 className="font-serif text-xl text-forest">
              {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
            </h2>
            <div className="space-y-2.5">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePick(i)}
                  className="w-full rounded-xl border-2 border-forest/15 bg-cream p-3.5 text-left text-sm font-medium text-forest hover:border-peacock cursor-pointer"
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

export default function ChallengePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Loading duel...</div>}>
      <ChallengeInner />
    </Suspense>
  );
}
