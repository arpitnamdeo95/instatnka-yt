"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Crown,
  HelpCircle,
  Layers,
  Lock,
  Search,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";
import { microgkConfig } from "@/config/microgk";

type ApiMicroPack = MicroTopicPack & {
  locked?: boolean;
  isFreePreview?: boolean;
  slidesCount?: number;
  flashcardsCount?: number;
  quizCount?: number;
};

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
  const [packs, setPacks] = useState<ApiMicroPack[]>([]);
  const [hasPaidAccess, setHasPaidAccess] = useState(false);
  const [priceInr, setPriceInr] = useState<number>(microgkConfig.pricing.fullAccessInr);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [progressBySlug, setProgressBySlug] = useState<Record<string, PackLocalProgress>>({});

  const loadPacks = React.useCallback(() => {
    setLoading(true);
    fetch("/api/micro-packs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.packs)) {
          setPacks(d.packs);
        } else {
          setPacks(
            DEFAULT_MICRO_PACKS.map((p, i) => ({
              ...p,
              isFreePreview: i < 2,
              locked: i >= 2,
              slidesCount: p.slides.length,
              flashcardsCount: p.flashcards.length,
              quizCount: p.quiz.length,
            }))
          );
        }
        if (typeof d?.hasPaidAccess === "boolean") setHasPaidAccess(d.hasPaidAccess);
        if (typeof d?.priceInr === "number" && d.priceInr >= 1) setPriceInr(d.priceInr);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadPacks();
  }, [loadPacks]);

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

  const subjects = useMemo(
    () => ["All", ...Array.from(new Set(packs.map((p) => p.subject || "General")))],
    [packs]
  );

  const visible = useMemo(() => {
    const bySubj =
      subjectFilter === "All"
        ? packs
        : packs.filter((p) => (p.subject || "General") === subjectFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bySubj;
    return bySubj.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.breadcrumb.toLowerCase().includes(q) ||
        (p.subject || "").toLowerCase().includes(q)
    );
  }, [packs, searchQuery, subjectFilter]);

  return (
    <StudentDockShell
      pageTitle="Micro-Topic Packs"
      pageSubtitle="9:16 Mobile E-Book · Flashcards · Quiz · Analysis"
      backHref="/dashboard"
      backLabel="Dashboard"
    >
      <div className="space-y-6">
        {/* Clean InstantKA Hero Header */}
        <header className="rounded-[28px] bg-gradient-to-r from-[#14382C] via-[#1B4A3A] to-[#A54B22] text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6A63A] text-[#14382C] px-3 py-1 text-xs font-extrabold">
                <Sparkles className="h-3.5 w-3.5" /> 9:16 Mobile-First Micro E-Books
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
                E-Book · Flashcards · Quiz · Analysis
              </h1>
              <p className="text-sm sm:text-base text-[#F6F0E3]/90 leading-relaxed">
                Simple, mobile-first 9:16 study packs built for Kerala PSC &amp; competitive exams —
                read or listen on the go, revise with flashcards, take quick quizzes, and spot your
                strong &amp; weak areas.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 border border-white/15">
                <p className="text-[11px] text-[#F6F0E3]/80 font-semibold">Total Packs</p>
                <p className="text-xl font-black text-white">{packs.length}</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 border border-white/15">
                <p className="text-[11px] text-[#F6F0E3]/80 font-semibold">Format</p>
                <p className="text-xl font-black text-[#E6A63A]">9:16</p>
              </div>
            </div>
          </div>
        </header>

        {/* Subject filter chips + Search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${subjectFilter === subj
                  ? "bg-[#14382C] dark:bg-[#A54B22] text-white shadow-xs"
                  : "bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-[#A54B22]"
                  }`}
              >
                {subj}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search micro-packs..."
              className="w-full h-9 pl-9 pr-8 rounded-full bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 text-xs text-[#181A1F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#A54B22]/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-60 rounded-[26px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] animate-pulse"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[26px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-10 text-center space-y-3">
            <p className="font-serif text-xl font-bold text-[#14382C] dark:text-white">
              No matching micro-packs found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search or selecting &ldquo;All&rdquo; subjects.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visible.map((pack, idx) => {
              const locked = Boolean(pack.locked) || (!hasPaidAccess && idx >= 2);
              const slidesTotal = pack.slidesCount ?? pack.slides.length;
              const cardsTotal = pack.flashcardsCount ?? pack.flashcards.length;
              const quizTotal = pack.quizCount ?? pack.quiz.length;
              const prog = progressBySlug[pack.slug];
              const pct = prog
                ? Math.min(
                  100,
                  Math.round(
                    (((prog.listened || 0) / Math.max(1, prog.totalSlides || 1) +
                      (prog.remembered || 0) / Math.max(1, prog.totalCards || 1) +
                      (prog.quizScore || 0) / Math.max(1, prog.totalQuiz || 1)) /
                      3) *
                    100
                  )
                )
                : 0;

              const cardInner = (
                <>
                  <div className="p-5 sm:p-6 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] font-bold">
                        {pack.subject}
                      </span>
                      <div className="flex items-center gap-2">
                        {locked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#14382C] text-[#E6A63A] px-2.5 py-0.5 text-[10px] font-black">
                            <Lock className="h-3 w-3" /> PRO
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-[#A9C4AA]/40 text-[#14382C] px-2.5 py-0.5 text-[10px] font-bold">
                            {hasPaidAccess ? "Unlocked" : "Free Trial"}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                          <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-400 font-medium truncate">
                        {pack.breadcrumb}
                      </p>
                      <h2 className="font-serif text-xl font-bold text-[#14382C] dark:text-white group-hover:text-[#A54B22] transition-colors mt-0.5 line-clamp-2">
                        {pack.title}
                      </h2>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#ECE4D0] dark:bg-white/5">
                        <Volume2 className="h-3.5 w-3.5 text-[#A54B22] shrink-0" />
                        {slidesTotal} pages
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#ECE4D0] dark:bg-white/5">
                        <Layers className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        {cardsTotal} cards
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#ECE4D0] dark:bg-white/5">
                        <HelpCircle className="h-3.5 w-3.5 text-[#A54B22] shrink-0" />
                        {quizTotal} quiz
                      </span>
                    </div>

                    {prog && !locked && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                          <span>Progress</span>
                          <span className="text-[#A54B22] dark:text-[#E6A63A] font-bold">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#ECE4D0] dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#14382C] to-[#A54B22]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="px-5 sm:px-6 py-4 bg-[#F6F0E3] dark:bg-white/[0.03] border-t border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    {locked ? (
                      <span className="text-xs font-semibold text-[#A54B22] inline-flex items-center gap-1.5">
                        <Crown className="h-3.5 w-3.5 shrink-0" />
                        Premium Pack · ₹{priceInr}/yr
                      </span>
                    ) : prog ? (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                        {prog.totalQuiz}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500 font-medium">Free preview ready</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A54B22] dark:text-[#E6A63A] shrink-0">
                      {locked ? "Unlock PRO" : "Open Pack"} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </>
              );

              if (locked) {
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="group h-full text-left rounded-[26px] bg-[#ECE4D0]/70 dark:bg-[#142620] border border-[#14382C]/15 hover:border-[#A54B22] shadow-xs overflow-hidden flex flex-col justify-between transition-all cursor-pointer"
                  >
                    {cardInner}
                  </button>
                );
              }

              return (
                <Link
                  key={pack.id}
                  href={`/packs/${pack.slug}`}
                  className="group h-full rounded-[26px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] hover:border-[#A54B22] shadow-xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all"
                >
                  {cardInner}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <MicroGkCheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        priceInr={priceInr}
        onUnlocked={() => {
          setCheckoutOpen(false);
          loadPacks();
        }}
      />
    </StudentDockShell>
  );
}
