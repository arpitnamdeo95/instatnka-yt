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
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Clean InstantKA Hero Header */}
        <header className="rounded-[28px] bg-gradient-to-r from-[#141B5E] via-[#1D3B8B] to-[#2563EB] text-white p-6 sm:p-8 shadow-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-1 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5" /> 5-Step Micro-Topic Packs
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
              Listen · Flashcards · Word Rain · Quiz
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 max-w-2xl">
              Master high-yield exam topics in 10 minutes with our free AI Voice Assistant,
              spaced flashcards, Word Rain sprints, and quick quizzes.
            </p>
          </div>
        </header>

        {/* Subject filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          {subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                subjectFilter === subj
                  ? "bg-[#141B5E] dark:bg-[#2563EB] text-white"
                  : "bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-[#2563EB]"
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
                className="h-56 rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] animate-pulse"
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
                  className="group rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] hover:border-[#2563EB] shadow-xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-0.5"
                >
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-[#2563EB] dark:text-blue-300 font-bold">
                        {pack.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                        <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-400 font-medium truncate">
                        {pack.breadcrumb}
                      </p>
                      <h2 className="font-serif text-xl font-bold text-[#141B5E] dark:text-white group-hover:text-[#2563EB] transition-colors mt-0.5">
                        {pack.title}
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5">
                        <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                        {pack.slides.length} slides
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5">
                        <Layers className="h-3.5 w-3.5 text-emerald-500" />
                        {pack.flashcards.length} cards
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5">
                        <CloudRain className="h-3.5 w-3.5 text-amber-500" />
                        {pack.wordRain.length || pack.flashcards.length} rain
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5">
                        <HelpCircle className="h-3.5 w-3.5 text-violet-500" />
                        {pack.quiz.length} quiz
                      </span>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-white/[0.03] border-t border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    {prog ? (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">Ready to start</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] dark:text-[#C9F269]">
                      Start Pack <ArrowRight className="h-3.5 w-3.5" />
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
