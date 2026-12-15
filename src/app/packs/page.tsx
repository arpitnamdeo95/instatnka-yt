"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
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

const SUBJECT_PALETTES = [
  {
    bar: "bg-[#0F5C4C]",
    badge: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    cta: "text-[#0F5C4C] dark:text-teal-300",
  },
  {
    bar: "bg-[#C2410C]",
    badge: "bg-orange-500/12 text-[#C2410C] dark:text-orange-300",
    cta: "text-[#C2410C] dark:text-orange-300",
  },
  {
    bar: "bg-[#B45309]",
    badge: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
    cta: "text-[#B45309] dark:text-amber-300",
  },
  {
    bar: "bg-[#5B21B6]",
    badge: "bg-violet-500/12 text-violet-800 dark:text-violet-300",
    cta: "text-[#5B21B6] dark:text-violet-300",
  },
];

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
    <div className="min-h-full bg-[#F7F6F2] dark:bg-[#0E1217] text-[#18181B] dark:text-slate-100 p-4 sm:p-6 lg:p-8 transition-colors">
      <div className="mx-auto max-w-[1240px] space-y-6">
        {/* Editorial Forest & Warm Ochre Header */}
        <header className="rounded-2xl bg-[#142620] text-white p-6 sm:p-8 border border-emerald-950/30 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/20 border border-amber-300/30 text-amber-200 px-3 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" /> Core Micro-Topic Course Packs
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Listen · Flashcards · Word Rain · Quiz
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/85 leading-relaxed">
                Each 10-minute pack takes you from guided voice narration to active flashcard
                recall, Word Rain reflex practice, and exam-level MCQs.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0 text-xs">
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
                <p className="text-amber-300 font-bold text-base leading-none">{packs.length}</p>
                <p className="text-emerald-100/75 mt-1">Active Packs</p>
              </div>
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
                <p className="text-emerald-300 font-bold text-base leading-none">
                  {packs.reduce((acc, p) => acc + p.flashcards.length, 0)}
                </p>
                <p className="text-emerald-100/75 mt-1">Flashcards</p>
              </div>
            </div>
          </div>
        </header>

        {/* Subject Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  subjectFilter === subj
                    ? "bg-[#142620] dark:bg-emerald-700 text-white"
                    : "bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] text-stone-600 dark:text-slate-300 hover:border-[#0F5C4C]"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-stone-500">
            Showing {visible.length} {visible.length === 1 ? "pack" : "packs"}
          </p>
        </div>

        {/* Aligned Equal-Height Pack Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-60 rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {visible.map((pack, idx) => {
              const prog = progressBySlug[pack.slug];
              const palette = SUBJECT_PALETTES[idx % SUBJECT_PALETTES.length];
              return (
                <Link
                  key={pack.id}
                  href={`/packs/${pack.slug}`}
                  className="group h-full rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] hover:border-[#0F5C4C] dark:hover:border-teal-500/60 shadow-2xs hover:shadow-sm overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className={`h-1.5 w-full ${palette.bar}`} />
                    <div className="p-5 sm:p-6 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`px-2.5 py-0.5 rounded-md font-bold ${palette.badge}`}>
                          {pack.subject}
                        </span>
                        <span className="inline-flex items-center gap-1 text-stone-500 dark:text-slate-400 font-semibold">
                          <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                        </span>
                      </div>

                      <div>
                        <p className="text-[11px] text-stone-400 dark:text-slate-500 font-medium truncate">
                          {pack.breadcrumb}
                        </p>
                        <h2 className="font-serif text-xl font-bold text-[#18181B] dark:text-white group-hover:text-[#0F5C4C] dark:group-hover:text-teal-300 transition-colors mt-1 leading-snug">
                          {pack.title}
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                          <Volume2 className="h-3.5 w-3.5 shrink-0" />
                          {pack.slides.length} slides
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300">
                          <Layers className="h-3.5 w-3.5 shrink-0" />
                          {pack.flashcards.length} cards
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-orange-50/80 dark:bg-orange-500/10 text-[#C2410C] dark:text-orange-300">
                          <CloudRain className="h-3.5 w-3.5 shrink-0" />
                          {pack.wordRain.length || pack.flashcards.length} rain
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-50/80 dark:bg-violet-500/10 text-violet-800 dark:text-violet-300">
                          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                          {pack.quiz.length} quiz
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-3.5 bg-stone-50/90 dark:bg-white/[0.02] border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between gap-3">
                    {prog ? (
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-stone-500 font-medium">5-step guided pack</span>
                    )}
                    <span className={`inline-flex items-center gap-1 text-xs font-bold ${palette.cta}`}>
                      Open Pack <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
