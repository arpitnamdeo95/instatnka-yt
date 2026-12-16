"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CloudRain, RotateCcw, Sparkles, ArrowRight, Pause, Play, Crown, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Mascot } from "@/components/ui/Mascot";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

interface RainQuestion {
  keyword: string;
  options: string[];
  correct: number;
}

const RAIN_ITEMS: RainQuestion[] = [
  { keyword: "Article 324", options: ["Election Commission", "Finance Commission", "UPSC"], correct: 0 },
  { keyword: "Aditya-L1", options: ["Moon Rover", "Solar Observatory", "Mars Orbiter"], correct: 1 },
  { keyword: "Article 280", options: ["CAG", "Finance Commission", "Attorney General"], correct: 1 },
  { keyword: "PM Surya Ghar", options: ["300 Units Solar Power", "Free LPG", "Crop Insurance"], correct: 0 },
  { keyword: "Thomas Cup", options: ["Women's Tennis", "Men's Badminton", "Hockey"], correct: 1 },
  { keyword: "Article 148", options: ["CAG of India", "Supreme Court", "Governor"], correct: 0 },
];

export default function WordRainGamePage() {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [calmPace, setCalmPace] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dropY, setDropY] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (paused || finished) return;
    const stepMs = calmPace ? 140 : 80;
    const timer = setInterval(() => {
      setDropY((y) => {
        if (y >= 88) {
          if (idx < RAIN_ITEMS.length - 1) {
            setIdx((i) => i + 1);
            return 0;
          }
          setFinished(true);
          return 88;
        }
        return y + 2;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [calmPace, finished, idx, paused]);

  const item = RAIN_ITEMS[idx];

  const handlePick = (optIdx: number) => {
    if (optIdx === item.correct) {
      setScore((s) => s + 10);
    }
    if (idx < RAIN_ITEMS.length - 1) {
      setIdx((i) => i + 1);
      setDropY(0);
    } else {
      setFinished(true);
    }
  };

  const reset = () => {
    setIdx(0);
    setScore(0);
    setDropY(0);
    setFinished(false);
    setPaused(false);
  };

  return (
    <StudentDockShell pageTitle="Word Rain" backHref="/dashboard" backLabel="Dashboard">
    <PremiumFeatureGate
      featureName="Current Affairs Word Rain"
      description="Word Rain is an exclusive 60-second revision arcade unlocked for Premium Course members. Upgrade once to play unlimited rounds."
    >
      <div className="mx-auto max-w-2xl space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A54B22] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="amber" className="mb-1">
                <Crown className="h-3.5 w-3.5" /> Premium Revision Arcade
              </Badge>
              <h1 className="font-serif text-3xl text-forest flex items-center gap-2">
                <CloudRain className="h-7 w-7 text-[#A54B22]" /> Current Affairs Word Rain
              </h1>
            </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCalmPace((c) => !c)}>
              {calmPace ? "Normal Pace" : "Calm Pace"}
            </Button>
            {!finished && (
              <Button variant="outline" size="sm" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </Button>
            )}
          </div>
        </div>

        {finished ? (
          <Card className="p-8 text-center space-y-5 bg-forest text-cream border-none">
            <Mascot mood="celebrating" className="w-24 h-24 mx-auto" />
            <h2 className="font-serif text-3xl text-gold">
              Round Complete! Score: {score} / {RAIN_ITEMS.length * 10}
            </h2>
            <p className="text-sm text-sage max-w-md mx-auto">
              Want crisp 15-minute video explanations and slide e-books for every 2026 topic?
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={reset} className="border-cream/30 text-cream">
                <RotateCcw className="h-4 w-4" /> Play Again
              </Button>
              <Link href="/#buy">
                <Button variant="primary">
                  Get the Full Course <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between text-xs font-mono text-peacock font-bold">
              <span>Score: {score}</span>
              <span>Word {idx + 1} of {RAIN_ITEMS.length}</span>
            </div>

            {/* Falling Keyword Arena */}
            <div className="relative h-56 rounded-2xl bg-gradient-to-b from-forest to-forest-2 overflow-hidden border border-gold/30 p-4">
              <div
                style={{ top: `${dropY}%` }}
                className="absolute left-1/2 -translate-x-1/2 rounded-full bg-gold text-forest px-5 py-2 font-serif text-lg sm:text-xl font-bold shadow-lg whitespace-nowrap transition-[top] duration-75"
              >
                <Sparkles className="inline h-4 w-4 mr-1.5 text-terracotta" />
                {item.keyword}
              </div>
            </div>

            <p className="text-xs text-center text-muted font-medium">
              Tap the matching answer before the keyword lands!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {item.options.map((opt, oIdx) => (
                <Button
                  key={opt}
                  variant="outline"
                  size="md"
                  onClick={() => handlePick(oIdx)}
                  className="w-full"
                >
                  {opt}
                </Button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </PremiumFeatureGate>
    </StudentDockShell>
  );
}
