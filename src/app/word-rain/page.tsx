"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CloudRain,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import type { MicroTopicPack } from "@/lib/micro-packs";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

interface RainQuestion {
  id: string;
  packSlug: string;
  packTitle: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint?: string;
}

function triggerHaptic(pattern: number | number[] = 10) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}

export default function WordRainGamePage() {
  const [items, setItems] = useState<RainQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPack, setSelectedPack] = useState<string>("all");

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedItems, setMissedItems] = useState<RainQuestion[]>([]);
  const [feedback, setFeedback] = useState<{
    status: "correct" | "wrong" | "missed";
    answer: string;
  } | null>(null);

  const [calmPace, setCalmPace] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dropY, setDropY] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    try {
      const savedBest = Number(localStorage.getItem("microgk_word_rain_best") || "0");
      if (Number.isFinite(savedBest) && savedBest > 0) setBestScore(savedBest);
    } catch {
      // ignore
    }

    let active = true;
    fetch("/api/micro-packs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const packs: MicroTopicPack[] = Array.isArray(d?.packs) ? d.packs : [];
        const extracted: RainQuestion[] = [];
        for (const pack of packs) {
          if (Array.isArray(pack.wordRain) && pack.wordRain.length > 0) {
            for (const wr of pack.wordRain) {
              extracted.push({
                id: `${pack.slug}_wr_${wr.id}`,
                packSlug: pack.slug,
                packTitle: pack.title,
                prompt: wr.prompt,
                options: wr.options,
                correctIndex: wr.correctIndex,
                hint: wr.hint,
              });
            }
          } else if (Array.isArray(pack.quiz) && pack.quiz.length > 0) {
            for (const q of pack.quiz) {
              extracted.push({
                id: `${pack.slug}_qz_${q.id}`,
                packSlug: pack.slug,
                packTitle: pack.title,
                prompt: q.question,
                options: q.options.slice(0, 4),
                correctIndex: q.correctIndex,
                hint: q.explanation,
              });
            }
          }
        }
        setItems(extracted);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const packOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!map.has(item.packSlug)) map.set(item.packSlug, item.packTitle);
    }
    return Array.from(map.entries()).map(([slug, title]) => ({ slug, title }));
  }, [items]);

  const activeItems = useMemo(() => {
    if (selectedPack === "all") return items;
    return items.filter((i) => i.packSlug === selectedPack);
  }, [items, selectedPack]);

  const currentItem = activeItems[idx] || null;
  const multiplier = streak >= 5 ? 3 : streak >= 2 ? 2 : 1;

  // Save best score when updated
  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem("microgk_word_rain_best", String(score));
      } catch {
        // ignore
      }
    }
  }, [score, bestScore]);

  const advanceRound = (nextLives: number) => {
    if (nextLives <= 0 || idx >= activeItems.length - 1) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setDropY(0);
    }
  };

  // Smooth falling drop timer
  useEffect(() => {
    if (loading || paused || finished || !currentItem || feedback) return;
    const stepMs = calmPace ? 120 : 72;
    const timer = setInterval(() => {
      setDropY((y) => {
        if (y >= 82) {
          triggerHaptic([15, 30, 15]);
          const nextLives = lives - 1;
          setLives(nextLives);
          setStreak(0);
          setMissedItems((prev) =>
            prev.some((m) => m.id === currentItem.id) ? prev : [...prev, currentItem]
          );
          setFeedback({
            status: "missed",
            answer: currentItem.options[currentItem.correctIndex] || "",
          });
          setTimeout(() => {
            setFeedback(null);
            advanceRound(nextLives);
          }, 750);
          return 82;
        }
        return y + 1.8;
      });
    }, stepMs);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calmPace, currentItem, feedback, finished, idx, lives, loading, paused]);

  const handlePick = (optIdx: number) => {
    if (!currentItem || feedback || finished) return;
    const isCorrect = optIdx === currentItem.correctIndex;

    if (isCorrect) {
      triggerHaptic(12);
      const nextStreak = streak + 1;
      const mult = nextStreak >= 5 ? 3 : nextStreak >= 2 ? 2 : 1;
      setScore((s) => s + 10 * mult);
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      setFeedback({
        status: "correct",
        answer: currentItem.options[currentItem.correctIndex] || "",
      });
      setTimeout(() => {
        setFeedback(null);
        advanceRound(lives);
      }, 480);
    } else {
      triggerHaptic([15, 30, 15]);
      const nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);
      setMissedItems((prev) =>
        prev.some((m) => m.id === currentItem.id) ? prev : [...prev, currentItem]
      );
      setFeedback({
        status: "wrong",
        answer: currentItem.options[currentItem.correctIndex] || "",
      });
      setTimeout(() => {
        setFeedback(null);
        advanceRound(nextLives);
      }, 850);
    }
  };

  const reset = (packSlugOverride?: string) => {
    triggerHaptic(8);
    if (packSlugOverride !== undefined) setSelectedPack(packSlugOverride);
    setIdx(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setLives(3);
    setCorrectCount(0);
    setMissedItems([]);
    setFeedback(null);
    setDropY(0);
    setFinished(false);
    setPaused(false);
  };

  const accuracyPct =
    activeItems.length > 0
      ? Math.round((correctCount / Math.max(1, Math.min(idx + 1, activeItems.length))) * 100)
      : 0;

  return (
    <StudentDockShell
      pageTitle="Word Rain Arcade"
      pageSubtitle="Fast-Recall Revision Game"
      backHref="/dashboard"
      backLabel="Dashboard"
    >
      <PremiumFeatureGate
        featureName="Current Affairs Word Rain"
        description="Word Rain is a fast-recall revision arcade unlocked for Premium members. Upgrade once to play unlimited rounds."
      >
        <div className="mx-auto max-w-xl space-y-4 pb-8">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A54B22] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalmPace((c) => !c)}
                className="min-h-[36px] px-3 rounded-full bg-[#ECE4D0] text-[#14382C] text-xs font-bold cursor-pointer"
              >
                {calmPace ? "Calm Pace" : "Fast Pace"}
              </button>
              {!finished && currentItem && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Resume game" : "Pause game"}
                  className="h-9 w-9 rounded-full bg-[#14382C] text-[#F6F0E3] flex items-center justify-center cursor-pointer"
                >
                  {paused ? <Play className="h-4 w-4 ml-0.5" /> : <Pause className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Pack Filter Chips */}
          {packOptions.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => reset("all")}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                  selectedPack === "all"
                    ? "bg-[#14382C] text-[#F6F0E3]"
                    : "bg-[#ECE4D0] text-[#14382C]/80"
                }`}
              >
                All Packs ({items.length})
              </button>
              {packOptions.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => reset(p.slug)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                    selectedPack === p.slug
                      ? "bg-[#14382C] text-[#F6F0E3]"
                      : "bg-[#ECE4D0] text-[#14382C]/80"
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}

          {/* Live HUD Strip */}
          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-2xl bg-white border border-[#14382C]/10 p-2.5 text-center shadow-xs">
              <p className="text-[10px] font-bold uppercase text-[#14382C]/55">Score</p>
              <p className="text-lg font-black text-[#14382C]">{score}</p>
            </div>
            <div className="rounded-2xl bg-white border border-[#14382C]/10 p-2.5 text-center shadow-xs">
              <p className="text-[10px] font-bold uppercase text-[#14382C]/55">Combo</p>
              <p className="text-lg font-black text-[#A54B22] flex items-center justify-center gap-0.5">
                <Flame className="h-4 w-4" /> x{multiplier}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#14382C]/10 p-2.5 text-center shadow-xs">
              <p className="text-[10px] font-bold uppercase text-[#14382C]/55">Lives</p>
              <div className="flex items-center justify-center gap-0.5 pt-1">
                {[0, 1, 2].map((h) => (
                  <Heart
                    key={h}
                    className={`h-4 w-4 ${
                      h < lives ? "text-[#A54B22] fill-[#A54B22]" : "text-[#14382C]/20"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-[#14382C] text-[#F6F0E3] p-2.5 text-center shadow-xs">
              <p className="text-[10px] font-bold uppercase text-[#A9C4AA]">Best</p>
              <p className="text-lg font-black text-[#E6A63A]">{bestScore}</p>
            </div>
          </div>

          {loading ? (
            <div className="h-72 rounded-[28px] bg-[#ECE4D0] animate-pulse" />
          ) : activeItems.length === 0 ? (
            <div className="rounded-[28px] bg-white border border-[#14382C]/12 p-8 text-center space-y-3">
              <CloudRain className="h-8 w-8 text-[#A54B22] mx-auto" />
              <h2 className="font-serif text-xl font-bold text-[#14382C]">
                No Word Rain rounds available yet
              </h2>
              <p className="text-sm text-[#14382C]/70">
                Publish Micro-Topic Packs with Word Rain or Quiz items in Admin to play here.
              </p>
              <Link
                href="/packs"
                className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold"
              >
                Open Micro-Topic Packs
              </Link>
            </div>
          ) : finished ? (
            <div className="rounded-[28px] bg-[#14382C] text-[#F6F0E3] p-6 space-y-5 shadow-md">
              <div className="text-center space-y-2">
                <span className="mx-auto h-14 w-14 rounded-2xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center">
                  <Trophy className="h-7 w-7" />
                </span>
                <p className="text-xs font-bold uppercase tracking-wider text-[#A9C4AA]">
                  Round Complete
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#E6A63A]">
                  Score: {score}
                </h2>
                <p className="text-xs text-[#F6F0E3]/80">
                  Accuracy {accuracyPct}% · Best Streak {maxStreak} · Personal Best {bestScore}
                </p>
              </div>

              {missedItems.length > 0 && (
                <div className="rounded-2xl bg-white/10 p-4 space-y-2.5 text-left">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#E6A63A]">
                    Revise Missed Items ({missedItems.length})
                  </p>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {missedItems.map((m) => (
                      <div key={m.id} className="rounded-xl bg-[#0E271E] p-3 text-xs space-y-0.5">
                        <p className="font-bold text-[#F6F0E3]">{m.prompt}</p>
                        <p className="text-[#A9C4AA] font-semibold">
                          Answer: {m.options[m.correctIndex]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => reset()}
                  className="min-h-[48px] rounded-2xl bg-[#E6A63A] text-[#14382C] text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> Play Again
                </button>
                <Link
                  href="/packs"
                  className="min-h-[48px] rounded-2xl bg-white/15 text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  Micro-Packs
                </Link>
              </div>
            </div>
          ) : currentItem ? (
            <div className="rounded-[28px] bg-white border border-[#14382C]/12 p-4 sm:p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-[#14382C]/65">
                <span className="inline-flex items-center gap-1 font-bold text-[#A54B22]">
                  <Zap className="h-3.5 w-3.5" /> Word {idx + 1} / {activeItems.length}
                </span>
                <span className="truncate max-w-[180px]">{currentItem.packTitle}</span>
              </div>

              {/* Deep Forest Falling Keyword Arena */}
              <div className="relative h-56 rounded-2xl bg-gradient-to-b from-[#14382C] via-[#1B4A3A] to-[#0E271E] overflow-hidden border border-[#E6A63A]/30 p-3">
                {/* Subtle danger zone line at bottom */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-3 inset-x-4 border-t border-dashed border-[#E6A63A]/40"
                />

                {paused ? (
                  <div className="absolute inset-0 bg-[#14382C]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-[#F6F0E3]">
                    <p className="font-serif text-xl font-bold">Game Paused</p>
                    <button
                      type="button"
                      onClick={() => setPaused(false)}
                      className="min-h-[44px] px-5 rounded-full bg-[#E6A63A] text-[#14382C] text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" /> Resume
                    </button>
                  </div>
                ) : feedback ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
                    {feedback.status === "correct" ? (
                      <>
                        <CheckCircle2 className="h-10 w-10 text-[#A9C4AA]" />
                        <p className="text-lg font-bold text-[#F6F0E3]">
                          +{10 * multiplier} Points!
                        </p>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-10 w-10 text-[#E6A63A]" />
                        <p className="text-sm font-bold text-[#F6F0E3]">
                          {feedback.status === "missed" ? "Time's up!" : "Not quite!"}
                        </p>
                        <p className="text-xs font-semibold text-[#A9C4AA]">
                          Correct: {feedback.answer}
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div
                    style={{ top: `${dropY}%` }}
                    className="absolute left-1/2 -translate-x-1/2 max-w-[90%] rounded-2xl bg-[#E6A63A] text-[#14382C] px-4 py-2.5 font-serif text-base sm:text-lg font-bold shadow-lg text-center transition-[top] duration-75"
                  >
                    <Sparkles className="inline h-4 w-4 mr-1 text-[#A54B22] shrink-0" />
                    {currentItem.prompt}
                  </div>
                )}
              </div>

              <p className="text-xs text-center font-semibold text-[#14382C]/65">
                Tap the matching answer before the card reaches the bottom!
              </p>

              {/* 48px Touch Target Option Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentItem.options.map((opt, oIdx) => (
                  <button
                    key={`${currentItem.id}_${oIdx}`}
                    type="button"
                    disabled={Boolean(feedback) || paused}
                    onClick={() => handlePick(oIdx)}
                    className="min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#F6F0E3] hover:bg-[#ECE4D0] border border-[#14382C]/15 text-sm font-bold text-[#14382C] text-left flex items-center justify-between gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                  >
                    <span>{opt}</span>
                    <span className="h-6 w-6 rounded-full bg-[#14382C]/10 text-[#14382C] text-[11px] font-black flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </PremiumFeatureGate>
    </StudentDockShell>
  );
}
