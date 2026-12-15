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
    <div className="min-h-full bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 p-4 sm:p-6 lg:p-8 transition-colors">
      <div className="mx-auto max-w-[1200px] space-y-6">
        {/* Clean Minimalist Studio Header */}
        <header className="rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Micro-Topic Packs
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
                Listen · Flashcards · Word Rain · Quiz
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Structured 10-minute modules combining voice narration, visual maps, spaced
                flashcards, Word Rain practice, and exam MCQs.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 px-4 py-2.5 text-center min-w-[96px]">
                <p className="text-zinc-900 dark:text-white font-bold text-xl leading-none">
                  {packs.length}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 font-medium">Packs</p>
              </div>
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 px-4 py-2.5 text-center min-w-[96px]">
                <p className="text-zinc-900 dark:text-white font-bold text-xl leading-none">
                  {packs.reduce((acc, p) => acc + p.flashcards.length, 0)}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 font-medium">Flashcards</p>
              </div>
            </div>
          </div>
        </header>

        {/* Subject Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  subjectFilter === subj
                    ? "bg-zinc-900 dark:bg-blue-600 text-white"
                    : "bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-zinc-500">
            Showing {visible.length} {visible.length === 1 ? "pack" : "packs"}
          </p>
        </div>

        {/* Clean Equal-Height Pack Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-56 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {visible.map((pack) => {
              const prog = progressBySlug[pack.slug];
              return (
                <Link
                  key={pack.id}
                  href={`/packs/${pack.slug}`}
                  className="group h-full rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-blue-600/60 dark:hover:border-blue-500/60 shadow-2xs hover:shadow-sm overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div className="p-5 sm:p-6 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold">
                        {pack.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-500 font-medium">
                        <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] text-zinc-400 font-medium truncate">
                        {pack.breadcrumb}
                      </p>
                      <h2 className="font-serif text-xl font-bold text-zinc-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors mt-1 leading-snug">
                        {pack.title}
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <Volume2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        {pack.slides.length} slides
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <Layers className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        {pack.flashcards.length} cards
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <CloudRain className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        {pack.wordRain.length || pack.flashcards.length} rain
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <HelpCircle className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        {pack.quiz.length} quiz
                      </span>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-3.5 bg-zinc-50/70 dark:bg-zinc-900/40 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                    {prog ? (
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-500 font-medium">5-step guided pack</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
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
