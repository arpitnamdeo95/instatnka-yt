"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RotateCw, Check, X, Bookmark, ArrowLeft } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_FLASHCARDS } from "@/lib/demo-data";
import { scheduleLeitnerReview } from "@/lib/leitner";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SpeakButton } from "@/components/ui/SpeakButton";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

export default function FlashcardsPage() {
  const { locale, t } = useLocale();
  const [cards, setCards] = useState(DEMO_FLASHCARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const card = cards[index];

  const handleGrade = async (knewIt: boolean) => {
    const { box } = scheduleLeitnerReview(card.box, knewIt);
    setCards((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, box } : c))
    );
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);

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
      }).catch(() => { });
    }
  };

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !savedIds[card.id];
    setSavedIds((p) => ({ ...p, [card.id]: next }));
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      await fetch("/api/learning/bookmarks", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: "flashcard", itemId: card.id }),
      }).catch(() => { });
    }
  };

  return (
    <StudentDockShell pageTitle="3D Flashcards" backHref="/dashboard" backLabel="Dashboard">
    <PremiumFeatureGate
      featureName="3D Spaced-Repetition Flashcards"
      description="Interactive 5-Box Leitner Flashcards are unlocked exclusively for Premium Course members. Buy Premium once to master all 2026 facts faster."
    >
      <div className="mx-auto max-w-2xl space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl text-forest">
                {t("common.flashcards")}
              </h1>
              <p className="text-xs sm:text-sm text-muted">
                5-Box Leitner Spaced Repetition • Card {index + 1} of {cards.length}
              </p>
            </div>
            <Badge variant="violet">
              {t("flashcards.box")} {card.box} / 5
            </Badge>
          </div>

          <div
            onClick={() => setFlipped(!flipped)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setFlipped(!flipped);
            }}
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`relative h-72 sm:h-80 w-full transition-transform duration-500 preserve-3d ${flipped ? "rotate-y-180" : ""
                }`}
            >
              <Card className="absolute inset-0 backface-hidden p-6 sm:p-8 flex flex-col justify-between border-2 border-forest/20 bg-cream-2">
                <div className="flex items-center justify-between">
                  <Badge variant="teal">Front</Badge>
                  <div className="flex items-center gap-2">
                    <SpeakButton
                      text={locale === "hi" && card.front_hi ? card.front_hi : card.front_en}
                      lang={locale}
                    />
                    <button
                      type="button"
                      onClick={toggleBookmark}
                      className={`p-1.5 rounded-lg transition-colors ${savedIds[card.id] ? "text-gold bg-gold/15" : "text-muted hover:text-forest"
                        }`}
                      aria-label="Bookmark flashcard"
                    >
                      <Bookmark className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                </div>
                <p className="font-serif text-2xl sm:text-3xl text-center text-forest">
                  {locale === "hi" && card.front_hi ? card.front_hi : card.front_en}
                </p>
                <p className="text-xs text-center text-muted flex items-center justify-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5 text-peacock" /> {t("flashcards.tapToFlip")}
                </p>
              </Card>

              <Card className="absolute inset-0 backface-hidden rotate-y-180 p-6 sm:p-8 flex flex-col justify-between bg-forest text-cream border-2 border-forest shadow-[6px_8px_0px_rgba(15,118,110,0.22)]">
                <Badge variant="amber" className="w-fit bg-gold/25 text-gold border-gold/40">
                  Answer
                </Badge>
                <p className="text-lg sm:text-xl font-medium text-center leading-relaxed text-cream-2">
                  {locale === "hi" && card.back_hi ? card.back_hi : card.back_en}
                </p>
                <p className="text-xs text-center text-sage">
                  Rate how well you remembered below
                </p>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleGrade(false)}
              className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              <X className="h-5 w-5" />
              {t("flashcards.forgot")} (Box 1)
            </Button>
            <Button variant="teal" size="lg" onClick={() => handleGrade(true)}>
              <Check className="h-5 w-5" />
              {t("flashcards.knewIt")} (Box {Math.min(5, card.box + 1)})
            </Button>
          </div>
      </div>
    </PremiumFeatureGate>
    </StudentDockShell>
  );
}
