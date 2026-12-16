"use client";

import React, { useState } from "react";
import { RotateCw, ChevronLeft, ChevronRight, Check, Sparkles, Layers } from "lucide-react";
import { SpeakButton } from "@/components/ui/SpeakButton";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface FlashcardItem {
  id: string;
  tag: string;
  reviewInterval: string;
  front: string;
  hint: string;
  back: string;
  mnemonic: string;
}

const SAMPLE_CARDS: FlashcardItem[] = [
  {
    id: "fc1",
    tag: "Polity • Constitution",
    reviewInterval: "Day 1 Review",
    front: "Article 324",
    hint: "Superintendence & control of elections in India",
    back: "Election Commission of India — headed by the Chief Election Commissioner (CEC) appointed by the President.",
    mnemonic: "3-2-4 = 3 Commissioners, 24×7 Free & Fair Elections.",
  },
  {
    id: "fc2",
    tag: "ISRO • Space 2026",
    reviewInterval: "Day 3 Review",
    front: "Aditya-L1 Mission",
    hint: "India's first space-based solar observatory",
    back: "Positioned at Sun–Earth Lagrange Point L1 (1.5 million km from Earth) using PSLV-C57 to study solar storms.",
    mnemonic: "Aditya = Sun, L1 = First Lagrange Parking Spot.",
  },
  {
    id: "fc3",
    tag: "Union Budget • Schemes",
    reviewInterval: "Day 7 Review",
    front: "PM Surya Ghar: Muft Bijli",
    hint: "Rooftop solar scheme for households",
    back: "Provides up to 300 units of free electricity per month to 1 crore households via rooftop solar subsidies.",
    mnemonic: "Surya = Sun • 300 Units Free Power.",
  },
  {
    id: "fc4",
    tag: "Sports • Trophies",
    reviewInterval: "Day 14 Review",
    front: "Thomas Cup vs Uber Cup",
    hint: "World Team Badminton Championships",
    back: "Thomas Cup = Men's World Badminton Championship • Uber Cup = Women's World Badminton Championship.",
    mnemonic: "T for Thomas (Men), U for Uber (Women).",
  },
];

export function InteractiveFlashcardShowcase() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<string, boolean>>({});

  const card = SAMPLE_CARDS[index];
  const masteredCount = Object.values(mastered).filter(Boolean).length;

  const goTo = (nextIdx: number) => {
    setFlipped(false);
    setIndex((nextIdx + SAMPLE_CARDS.length) % SAMPLE_CARDS.length);
  };

  const handleMaster = () => {
    setMastered((p) => ({ ...p, [card.id]: true }));
    goTo(index + 1);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="violet">
            <Layers className="h-3.5 w-3.5" /> Interactive 3D Flashcards
          </Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white">
            Tap, Flip &amp; Lock Facts Into Long-Term Memory
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            High-contrast spaced-repetition flashcards with built-in audio pronunciation and memory hooks—crafted for effortless 2-minute phone revision.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-2xl bg-[#F6F0E3] dark:bg-white/10 px-4 py-2.5 text-xs font-mono font-bold text-[#14382C] dark:text-[#E6A63A] shrink-0">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Mastered: {masteredCount} / {SAMPLE_CARDS.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Flip Card */}
        <div className="lg:col-span-7">
          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setFlipped((f) => !f);
            }}
            className="perspective-1000 cursor-pointer select-none group"
          >
            <div
              className={`relative h-72 sm:h-80 w-full transition-transform duration-500 ease-out preserve-3d ${
                flipped ? "rotate-y-180" : "group-hover:-translate-y-1"
              }`}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden rounded-[26px] p-6 sm:p-8 flex flex-col justify-between bg-[#ECE4D0] dark:bg-[#0E1C17] border border-black/[0.07] dark:border-white/10 shadow-[0_20px_44px_-16px_rgba(20, 56, 44,0.16)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#A54B22]/10 text-[#A54B22] dark:text-[#E6A63A] px-3 py-1 text-xs font-bold">
                    {card.tag}
                  </span>
                  <SpeakButton text={card.front} lang="en" />
                </div>

                <div className="text-center space-y-2.5">
                  <p className="font-serif text-3xl sm:text-4xl font-bold text-[#14382C] dark:text-white">
                    {card.front}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {card.hint}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold">
                    {card.reviewInterval}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 px-3 py-1 font-bold text-[#A54B22] dark:text-[#E6A63A] shadow-xs">
                    <RotateCw className="h-3.5 w-3.5" /> Tap card to flip
                  </span>
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-[26px] p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#14382C] via-[#1B2B7C] to-[#A54B22] text-white border border-white/15 shadow-[0_24px_50px_-14px_rgba(165, 75, 34,0.45)]">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#E6A63A] text-[#14382C] px-3 py-1 text-xs font-bold">
                    Answer &amp; Memory Hook
                  </span>
                  <SpeakButton
                    text={card.back}
                    lang="en"
                    className="bg-white/15 text-white border-white/25 hover:bg-white/25"
                  />
                </div>

                <p className="text-base sm:text-lg font-medium text-center leading-relaxed text-white">
                  {card.back}
                </p>

                <div className="rounded-2xl bg-black/25 border border-white/15 px-4 py-2.5 text-xs text-[#E6A63A] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    <strong className="text-white">Mnemonic:</strong> {card.mnemonic}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => goTo(index - 1)}>
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
              <span className="text-xs font-mono font-bold text-slate-500 px-2">
                {index + 1} / {SAMPLE_CARDS.length}
              </span>
              <Button variant="outline" size="sm" onClick={() => goTo(index + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Button variant="primary" size="sm" onClick={handleMaster}>
              <Check className="h-4 w-4" /> Knew It (Next Card)
            </Button>
          </div>
        </div>

        {/* Spaced Review Explainer */}
        <div className="lg:col-span-5 space-y-3">
          {[
            {
              day: "Day 1",
              title: "Immediate Recall",
              desc: "Reinforce key facts right after watching the 15-minute video lesson.",
            },
            {
              day: "Day 3 & 7",
              title: "Spaced Repetition",
              desc: "Cards you miss return sooner; cards you master space out automatically.",
            },
            {
              day: "Day 14",
              title: "Exam-Ready Lock",
              desc: "Zero last-minute panic—dates, bills & awards stay razor sharp on exam day.",
            },
          ].map((step) => (
            <div
              key={step.day}
              className="rounded-2xl bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] p-4 flex items-start gap-3.5 hover:-translate-y-0.5 transition-transform"
            >
              <span className="rounded-xl bg-[#14382C] text-[#E6A63A] px-2.5 py-1 font-mono text-xs font-bold shrink-0">
                {step.day}
              </span>
              <div>
                <h3 className="font-bold text-sm text-[#14382C] dark:text-white">{step.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
