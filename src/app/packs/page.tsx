"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CloudRain,
  HelpCircle,
  Layers,
  Sparkles,
  Volume2,
} from "lucide-react";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";

interface PackLocalProgress {
  listened: number;
  totalSlides: number;
  remembered: number;
  totalCards: number;
  rainScore: number;
  quizScore: number;
  totalQuiz: number;
}

export default function MicroPacksHubPage() {
  const [packs, setPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [progressBySlug, setProgressBySlug] = useState<Record<string, PackLocalProgress>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/micro-packs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && Array.isArray(d?.packs) && d.packs.length > 0) {
          setPacks(d.packs);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const next: Record<string, PackLocalProgress> = {};
      for (const p of packs) {
        try {
          const raw = localStorage.getItem(`instantka_pack_progress_${p.slug}`);
          if (raw) {
            next[p.slug] = JSON.parse(raw) as PackLocalProgress;
          }
        } catch {
          // ignore
        }
      }
      setProgressBySlug(next);
    });
    return () => cancelAnimationFrame(raf);
  }, [packs]);

  const subjects = ["All", ...Array.from(new Set(packs.map((p) => p.subject || "General")))];
  const visible =
    subjectFilter === "All"
      ? packs
      : packs.filter((p) => (p.subject || "General") === subjectFilter);

  return (
    <div className="min-h-screen bg-[#140E16] text-white">
      {/* Vibrant Magenta Top Header */}
      <header className="w-full bg-[#EC135F] px-4 sm:px-8 py-6 sm:py-8">
        <div className="mx-auto max-w-6xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-black/20 hover:bg-black/30 px-3 py-1.5 text-xs font-bold text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
            <span className="text-lg sm:text-xl font-black tracking-tight">
              Instant<span className="text-[#FFC107]">KA</span> Micro-Topic Packs
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Listen · Flashcards · Word Rain · Quiz
            </h1>
            <p className="text-sm sm:text-base text-white/90 max-w-2xl">
              10-minute exam micro-topics designed for fast memory retention — powered by a free
              hands-free Voice Assistant, spaced flashcards, and Word Rain arcade sprints.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-8 space-y-6">
        {/* Subject filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          {subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                subjectFilter === subj
                  ? "bg-[#FFC107] text-[#140E16]"
                  : "bg-white/10 text-white/80 hover:bg-white/15"
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-56 rounded-3xl bg-[#221723] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visible.map((pack) => {
              const prog = progressBySlug[pack.slug];
              return (
                <Link
                  key={pack.id}
                  href={`/packs/${pack.slug}`}
                  className="group rounded-3xl bg-[#221723] border border-white/10 hover:border-[#FFC107]/60 overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-0.5"
                >
                  <div>
                    <div
                      className="h-2 w-full"
                      style={{ backgroundColor: pack.accentColor || "#EC135F" }}
                    />
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#FFC107] font-bold">
                          {pack.subject}
                        </span>
                        <span className="inline-flex items-center gap-1 text-white/65 font-semibold">
                          <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                        </span>
                      </div>

                      <div>
                        <p className="text-[11px] text-white/55 font-medium truncate">
                          {pack.breadcrumb}
                        </p>
                        <h2 className="text-xl font-black text-white group-hover:text-[#FFC107] transition-colors mt-0.5">
                          {pack.title}
                        </h2>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-white/80">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25">
                          <Volume2 className="h-3.5 w-3.5 text-[#FFC107]" />
                          {pack.slides.length} slides
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25">
                          <Layers className="h-3.5 w-3.5 text-emerald-400" />
                          {pack.flashcards.length} cards
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25">
                          <CloudRain className="h-3.5 w-3.5 text-pink-400" />
                          {pack.wordRain.length || pack.flashcards.length} rain
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25">
                          <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
                          {pack.quiz.length} quiz
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-4 bg-black/20 border-t border-white/10 flex items-center justify-between gap-3">
                    {prog ? (
                      <span className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-white/55 font-medium">Not started yet</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FFC107]">
                      Start Pack <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
