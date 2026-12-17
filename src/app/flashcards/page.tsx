"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Layers,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { scheduleLeitnerReview } from "@/lib/leitner";
import type { MicroTopicPack } from "@/lib/micro-packs";
import { SpeakButton } from "@/components/ui/SpeakButton";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

interface RealFlashcard {
  id: string;
  packSlug: string;
  packTitle: string;
  subject: string;
  question: string;
  answer: string;
  memoryTrick?: string;
  tag?: string;
  box: number;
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

export default function FlashcardsPage() {
  const [cards, setCards] = useState<RealFlashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPack, setSelectedPack] = useState<string>("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [knewCount, setKnewCount] = useState(0);
  const [forgotCount, setForgotCount] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/micro-packs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const packs: MicroTopicPack[] = Array.isArray(d?.packs) ? d.packs : [];
        const extracted: RealFlashcard[] = [];
        for (const pack of packs) {
          if (!Array.isArray(pack.flashcards) || pack.flashcards.length === 0) continue;
          for (const fc of pack.flashcards) {
            extracted.push({
              id: `${pack.slug}_${fc.id}`,
              packSlug: pack.slug,
              packTitle: pack.title,
              subject: pack.subject || "Current Affairs",
              question: fc.question,
              answer: fc.answer,
              memoryTrick: fc.memoryTrick,
              tag: fc.tag,
              box: 1,
            });
          }
        }
        setCards(extracted);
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
    for (const c of cards) {
      if (!map.has(c.packSlug)) map.set(c.packSlug, c.packTitle);
    }
    return Array.from(map.entries()).map(([slug, title]) => ({ slug, title }));
  }, [cards]);

  const visibleCards = useMemo(() => {
    if (selectedPack === "all") return cards;
    return cards.filter((c) => c.packSlug === selectedPack);
  }, [cards, selectedPack]);

  const safeIndex = visibleCards.length > 0 ? index % visibleCards.length : 0;
  const card = visibleCards[safeIndex] || null;
  const progressPct =
    visibleCards.length > 0 ? Math.round(((safeIndex + 1) / visibleCards.length) * 100) : 0;

  const handleGrade = async (knewIt: boolean) => {
    if (!card) return;
    triggerHaptic(knewIt ? 12 : [15, 30, 15]);
    const { box } = scheduleLeitnerReview(card.box, knewIt);
    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, box } : c)));
    if (knewIt) setKnewCount((n) => n + 1);
    else setForgotCount((n) => n + 1);
    setFlipped(false);
    setIndex((prev) => (visibleCards.length > 0 ? (prev + 1) % visibleCards.length : 0));

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      await fetch("/api/learning/flashcard-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardId: card.id,
          currentBox: card.box,
          knewIt,
        }),
      }).catch(() => {});
    }
  };

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!card) return;
    triggerHaptic(8);
    const next = !savedIds[card.id];
    setSavedIds((p) => ({ ...p, [card.id]: next }));
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      await fetch("/api/learning/bookmarks", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: "flashcard", itemId: card.id }),
      }).catch(() => {});
    }
  };

  const resetSession = () => {
    triggerHaptic(8);
    setIndex(0);
    setFlipped(false);
    setKnewCount(0);
    setForgotCount(0);
  };

  return (
    <StudentDockShell
      pageTitle="Flashcards"
      pageSubtitle="5-Box Spaced Repetition"
      backHref="/dashboard"
      backLabel="Dashboard"
    >
      <PremiumFeatureGate
        featureName="Spaced-Repetition Flashcards"
        description="Interactive 5-Box Leitner Flashcards are unlocked for Premium members. Upgrade once to revise every fact faster."
      >
        <div className="mx-auto max-w-xl space-y-5 pb-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A54B22] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
            {(knewCount > 0 || forgotCount > 0) && (
              <button
                type="button"
                onClick={resetSession}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#14382C]/70 hover:text-[#14382C] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>

          {/* Header & Session Stats */}
          <div className="rounded-3xl bg-[#14382C] text-[#F6F0E3] p-5 space-y-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E6A63A]">
                  Active Recall Deck
                </p>
                <h1 className="font-serif text-2xl font-bold leading-snug mt-0.5">
                  Spaced-Repetition Flashcards
                </h1>
              </div>
              {card && (
                <span className="rounded-full bg-[#E6A63A] text-[#14382C] px-3 py-1 text-xs font-black shrink-0">
                  Box {card.box} / 5
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/10 py-2 px-2">
                <p className="text-base font-bold">{visibleCards.length}</p>
                <p className="text-[10px] text-[#F6F0E3]/75 font-semibold">Total Cards</p>
              </div>
              <div className="rounded-2xl bg-white/10 py-2 px-2">
                <p className="text-base font-bold text-[#A9C4AA]">{knewCount}</p>
                <p className="text-[10px] text-[#F6F0E3]/75 font-semibold">Knew It</p>
              </div>
              <div className="rounded-2xl bg-white/10 py-2 px-2">
                <p className="text-base font-bold text-[#E6A63A]">{forgotCount}</p>
                <p className="text-[10px] text-[#F6F0E3]/75 font-semibold">Review Again</p>
              </div>
            </div>
          </div>

          {/* Pack Filter Chips */}
          {packOptions.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedPack("all");
                  setIndex(0);
                  setFlipped(false);
                }}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                  selectedPack === "all"
                    ? "bg-[#14382C] text-[#F6F0E3]"
                    : "bg-[#ECE4D0] text-[#14382C]/80"
                }`}
              >
                All Packs ({cards.length})
              </button>
              {packOptions.map((opt) => (
                <button
                  key={opt.slug}
                  type="button"
                  onClick={() => {
                    setSelectedPack(opt.slug);
                    setIndex(0);
                    setFlipped(false);
                  }}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                    selectedPack === opt.slug
                      ? "bg-[#14382C] text-[#F6F0E3]"
                      : "bg-[#ECE4D0] text-[#14382C]/80"
                  }`}
                >
                  {opt.title}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="h-80 rounded-[28px] bg-[#ECE4D0] animate-pulse" />
          ) : !card ? (
            <div className="rounded-[28px] bg-white border border-[#14382C]/12 p-8 text-center space-y-3">
              <Layers className="h-8 w-8 text-[#A54B22] mx-auto" />
              <h2 className="font-serif text-xl font-bold text-[#14382C]">
                No flashcards available yet
              </h2>
              <p className="text-sm text-[#14382C]/70">
                Publish flashcards in your Micro-Topic Packs from the Admin panel to study them here.
              </p>
              <Link
                href="/packs"
                className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold"
              >
                Open Micro-Topic Packs
              </Link>
            </div>
          ) : (
            <>
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#14382C]/70">
                  <span>
                    Card {safeIndex + 1} of {visibleCards.length}
                  </span>
                  <span className="truncate max-w-[200px] text-[#A54B22]">{card.packTitle}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#ECE4D0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#14382C] to-[#A54B22] transition-all duration-300"
                    style={{ width: `${Math.max(4, progressPct)}%` }}
                  />
                </div>
              </div>

              {/* Clean, Rock-Solid Flip Card (zero 3D overlap bugs on mobile or desktop) */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  triggerHaptic(8);
                  setFlipped((f) => !f);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchStartX === null || !flipped) return;
                  const diff = touchStartX - e.changedTouches[0].clientX;
                  if (diff > 60) void handleGrade(false);
                  if (diff < -60) void handleGrade(true);
                  setTouchStartX(null);
                }}
                className={`min-h-[320px] sm:min-h-[350px] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between gap-6 cursor-pointer select-none transition-colors shadow-md border-2 ${
                  flipped
                    ? "bg-[#14382C] text-[#F6F0E3] border-[#E6A63A]/60"
                    : "bg-white text-[#14382C] border-[#14382C]/15"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shrink-0 ${
                        flipped
                          ? "bg-[#E6A63A] text-[#14382C]"
                          : "bg-[#ECE4D0] text-[#A54B22]"
                      }`}
                    >
                      {flipped ? "Answer" : "Question"}
                    </span>
                    {card.tag && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold truncate ${
                          flipped
                            ? "bg-white/15 text-[#F6F0E3]"
                            : "bg-[#14382C]/8 text-[#14382C]/75"
                        }`}
                      >
                        {card.tag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <SpeakButton text={flipped ? card.answer : card.question} lang="en" />
                    <button
                      type="button"
                      onClick={toggleBookmark}
                      aria-label="Bookmark flashcard"
                      className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        savedIds[card.id]
                          ? "bg-[#E6A63A]/25 text-[#E6A63A]"
                          : flipped
                          ? "bg-white/10 text-[#F6F0E3]/80"
                          : "bg-[#F6F0E3] text-[#14382C]/60"
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${savedIds[card.id] ? "fill-current" : ""}`} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-2">
                  <p
                    className={`font-serif font-bold leading-snug ${
                      flipped ? "text-xl sm:text-2xl text-[#F6F0E3]" : "text-2xl sm:text-3xl text-[#14382C]"
                    }`}
                  >
                    {flipped ? card.answer : card.question}
                  </p>

                  {flipped && card.memoryTrick && (
                    <div className="rounded-2xl bg-white/10 border border-[#E6A63A]/35 px-4 py-2.5 text-left max-w-md w-full">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E6A63A] flex items-center gap-1 mb-0.5">
                        <Sparkles className="h-3 w-3" /> Memory Hook
                      </p>
                      <p className="text-xs sm:text-sm text-[#F6F0E3]/90 leading-relaxed">
                        {card.memoryTrick}
                      </p>
                    </div>
                  )}
                </div>

                <p
                  className={`text-xs text-center font-semibold flex items-center justify-center gap-1.5 ${
                    flipped ? "text-[#A9C4AA]" : "text-[#14382C]/55"
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {flipped
                    ? "Tap to flip back · or rate below"
                    : "Tap card to reveal answer"}
                </p>
              </div>

              {/* 48px Touch Target Action Buttons */}
              {!flipped ? (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setFlipped(true);
                  }}
                  className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <RotateCw className="h-4 w-4 text-[#E6A63A]" /> Show Answer
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => void handleGrade(false)}
                    className="min-h-[52px] rounded-2xl bg-[#F5DDD1] border border-[#A54B22]/30 text-[#A54B22] text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <X className="h-4 w-4" /> Forgot (Box 1)
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGrade(true)}
                    className="min-h-[52px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <Check className="h-4 w-4 text-[#E6A63A]" /> Knew It (Box {Math.min(5, card.box + 1)})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </PremiumFeatureGate>
    </StudentDockShell>
  );
}
