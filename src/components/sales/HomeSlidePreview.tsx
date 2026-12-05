"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const PREVIEW_SLIDES = [
  {
    page: 1,
    chapter: "Part 1 • Appointments & Polity",
    title: "Election Commission of India (Article 324)",
    bullets: [
      "Constitutional body under Part XV (Articles 324–329).",
      "Headed by Chief Election Commissioner (CEC) + 2 Election Commissioners.",
      "Tenure: 6 years or up to age 65 (whichever is earlier).",
    ],
    hook: "3-2-4 = 3 Commissioners, 24×7 Free & Fair Elections.",
  },
  {
    page: 2,
    chapter: "Part 2 • Union Budget & Schemes",
    title: "PM Surya Ghar: Muft Bijli Yojana",
    bullets: [
      "Targets 1 crore households with rooftop solar installations.",
      "Provides up to 300 units of free electricity per month.",
      "Central financial assistance directly credited to bank accounts.",
    ],
    hook: "Surya (Sun) → 300 Units Free Rooftop Power.",
  },
  {
    page: 3,
    chapter: "Part 3 • ISRO & Space 2026",
    title: "Aditya-L1 Solar Observatory",
    bullets: [
      "Launched aboard PSLV-C57 to Sun–Earth Lagrange Point L1.",
      "Located ~1.5 million km from Earth for uninterrupted Sun view.",
      "Studies solar corona, chromosphere & space weather storms.",
    ],
    hook: "Aditya = Sun • L1 = First Lagrange Parking Spot.",
  },
];

export function HomeSlidePreview() {
  const [idx, setIdx] = useState(0);
  const slide = PREVIEW_SLIDES[idx];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <Badge variant="amber">
            <BookOpen className="h-3.5 w-3.5" /> Interactive Slide E-Book Preview
          </Badge>
          <h2 className="font-serif text-3xl sm:text-4xl text-forest leading-tight">
            Flip Through Crisp Revision Slides—Not 200-Page PDFs
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Right after each 15-minute video, open the matching slide e-book. Every slide is designed for 360px mobile screens with high contrast, zero clutter, and automatic last-page memory.
          </p>
          <div className="flex items-center gap-2 text-xs font-semibold text-peacock">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Protected slide viewer with swipe, zoom &amp; dynamic watermark</span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Card className="overflow-hidden border-2 border-forest/20 bg-cream-2 shadow-[0_20px_50px_rgba(20,35,65,0.12)]">
            {/* Slide Header */}
            <div className="bg-forest text-cream px-5 py-3.5 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-gold font-bold">
                {slide.chapter}
              </span>
              <span className="font-mono text-xs text-sage">
                Slide {slide.page} / {PREVIEW_SLIDES.length}
              </span>
            </div>

            {/* Slide Body */}
            <div className="p-6 sm:p-8 space-y-5 min-h-[250px] flex flex-col justify-between bg-cream">
              <div className="space-y-4">
                <h3 className="font-serif text-2xl text-forest leading-snug">
                  {slide.title}
                </h3>
                <ul className="space-y-2.5 text-sm text-ink">
                  {slide.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="h-2 w-2 rounded-full bg-terracotta mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-peacock/10 border border-peacock/25 px-4 py-2.5 text-xs text-forest flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-peacock shrink-0" />
                <span>
                  <strong>Memory Hook:</strong> {slide.hook}
                </span>
              </div>
            </div>

            {/* Slide Footer Controls */}
            <div className="px-5 py-3 bg-cream-2 border-t border-forest/10 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setIdx((i) => (i - 1 + PREVIEW_SLIDES.length) % PREVIEW_SLIDES.length)
                }
              >
                <ChevronLeft className="h-4 w-4" /> Prev Slide
              </Button>
              <div className="flex items-center gap-1.5">
                {PREVIEW_SLIDES.map((s, i) => (
                  <button
                    key={s.page}
                    type="button"
                    aria-label={`Slide ${s.page}`}
                    onClick={() => setIdx(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === idx ? "w-6 bg-terracotta" : "w-2 bg-forest/20"
                    }`}
                  />
                ))}
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIdx((i) => (i + 1) % PREVIEW_SLIDES.length)}
              >
                Next Slide <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
