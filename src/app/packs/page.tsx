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
    bar: "bg-rose-500",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
    cta: "text-rose-600 dark:text-rose-400",
  },
  {
    bar: "bg-indigo-600",
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    cta: "text-indigo-600 dark:text-indigo-400",
  },
  {
    bar: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    cta: "text-emerald-600 dark:text-emerald-400",
  },
  {
    bar: "bg-amber-500",
    badge: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
    cta: "text-amber-600 dark:text-amber-400",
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
    <div className="min-h-full bg-[#F8FAFC] dark:bg-[#090D16] text-[#0F172A] dark:text-slate-100 p-4 sm:p-6 lg:p-7 transition-colors">
      <div className="mx-auto max-w-[1240px] space-y-6">
        {/* Crisp White & Obsidian Studio Header */}
        <header className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-300 px-3 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" /> 5-Step Micro-Topic Packs
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
                Listen · Flashcards · Word Rain · Quiz
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Each 10-minute guided pack combines free AI voice narration, visual maps, spaced
                flashcards, Word Rain reflex practice, and exam MCQs.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-4 py-3">
                <p className="text-indigo-600 dark:text-indigo-400 font-black text-xl leading-none">
                  {packs.length}
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Active Packs</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-4 py-3">
                <p className="text-emerald-600 dark:text-emerald-400 font-black text-xl leading-none">
                  {packs.reduce((acc, p) => acc + p.flashcards.length, 0)}
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Flashcards</p>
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
                    ? "bg-[#4F46E5] text-white shadow-2xs"
                    : "bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-500">
            Showing {visible.length} {visible.length === 1 ? "pack" : "packs"}
          </p>
        </div>

        {/* Aligned Equal-Height Pack Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-60 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 animate-pulse"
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
                  className="group h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/70 shadow-2xs hover:shadow-sm overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className={`h-1 w-full ${palette.bar}`} />
                    <div className="p-5 sm:p-6 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`px-2.5 py-0.5 rounded-md font-bold ${palette.badge}`}>
                          {pack.subject}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-semibold">
                          <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                        </span>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-400 font-medium truncate">
                          {pack.breadcrumb}
                        </p>
                        <h2 className="font-serif text-xl font-bold text-[#0F172A] dark:text-white group-hover:text-[#4F46E5] dark:group-hover:text-indigo-300 transition-colors mt-1 leading-snug">
                          {pack.title}
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                          <Volume2 className="h-3.5 w-3.5 shrink-0" />
                          {pack.slides.length} slides
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300">
                          <Layers className="h-3.5 w-3.5 shrink-0" />
                          {pack.flashcards.length} cards
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300">
                          <CloudRain className="h-3.5 w-3.5 shrink-0" />
                          {pack.wordRain.length || pack.flashcards.length} rain
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                          {pack.quiz.length} quiz
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-3.5 bg-slate-50/80 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    {prog ? (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">5-step guided pack</span>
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
