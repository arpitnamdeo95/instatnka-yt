"use client";

import React, { useState } from "react";
import { RotateCw, ChevronLeft, ChevronRight, Check, Sparkles, Layers } from "lucide-react";
import { SpeakButton } from "@/components/ui/SpeakButton";
import { Badge, Card } from "@/components/ui/Card";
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
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="violet">
            <Layers className="h-3.5 w-3.5" /> Interactive 3D Flashcards
          </Badge>
          <h2 className="font-serif text-3xl sm:text-4xl text-forest">
            Tap, Flip &amp; Lock Facts Into Long-Term Memory
          </h2>
          <p className="text-sm sm:text-base text-muted max-w-2xl">
            Every chapter includes high-contrast spaced-repetition flashcards with audio pronunciation and memory hooks—built for rapid 2-minute revision on any phone.
          </p>
        </div>
        <div className="rounded-2xl bg-sand px-4 py-2.5 text-xs font-mono font-bold text-forest shrink-0">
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
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`relative h-72 sm:h-80 w-full transition-transform duration-500 preserve-3d ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front Face */}
              <Card className="absolute inset-0 backface-hidden p-6 sm:p-8 flex flex-col justify-between border-2 border-forest/20 bg-cream-2 shadow-[6px_10px_0px_rgba(20,35,65,0.1)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="teal">{card.tag}</Badge>
                  <SpeakButton text={card.front} lang="en" />
                </div>

                <div className="text-center space-y-2">
                  <p className="font-serif text-2xl sm:text-4xl text-forest">
                    {card.front}
                  </p>
                  <p className="text-xs sm:text-sm text-muted">{card.hint}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="font-mono text-peacock font-semibold">
                    {card.reviewInterval}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                    <RotateCw className="h-3.5 w-3.5" /> Tap card to flip
                  </span>
                </div>
              </Card>

              {/* Back Face */}
              <Card className="absolute inset-0 backface-hidden rotate-y-180 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-forest to-forest-2 text-cream border-2 border-gold/40 shadow-[6px_10px_0px_rgba(13,148,136,0.22)]">
                <div className="flex items-center justify-between">
                  <Badge className="bg-gold/25 text-gold border border-gold/40">
                    Answer &amp; Memory Hook
                  </Badge>
                  <SpeakButton text={card.back} lang="en" className="bg-white/10 text-cream border-white/25" />
                </div>

                <p className="text-base sm:text-lg font-medium text-center leading-relaxed text-cream">
                  {card.back}
                </p>

                <div className="rounded-xl bg-white/10 border border-gold/30 px-3.5 py-2 text-xs text-gold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Mnemonic:</strong> {card.mnemonic}
                  </span>
                </div>
              </Card>
            </div>
          </div>

          {/* Card Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => goTo(index - 1)}>
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
              <span className="text-xs font-mono font-bold text-muted px-2">
                {index + 1} / {SAMPLE_CARDS.length}
              </span>
              <Button variant="outline" size="sm" onClick={() => goTo(index + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Button variant="teal" size="sm" onClick={handleMaster}>
              <Check className="h-4 w-4" /> Knew It (Next Card)
            </Button>
          </div>
        </div>

        {/* Spaced Review Explainer */}
        <div className="lg:col-span-5 space-y-3">
          {[
            { day: "Day 1", title: "Immediate Recall", desc: "Reinforce key facts right after watching the 15-minute video." },
            { day: "Day 3 & 7", title: "Spaced Repetition", desc: "Cards you miss return sooner; cards you know move to longer intervals." },
            { day: "Day 14", title: "Exam-Ready Lock", desc: "Zero last-minute cramming—facts stay fresh until exam day." },
          ].map((step) => (
            <Card key={step.day} className="p-4 flex items-start gap-3.5 bg-cream-2">
              <span className="rounded-xl bg-forest text-gold px-2.5 py-1 font-mono text-xs font-bold shrink-0">
                {step.day}
              </span>
              <div>
                <h3 className="font-serif text-base text-forest">{step.title}</h3>
                <p className="text-xs text-muted mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
