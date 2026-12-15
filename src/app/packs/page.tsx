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
import { CheckoutModal } from "@/components/sales/CheckoutModal";

interface PackLocalProgress {
  listened: number;
  totalSlides: number;
  remembered: number;
  totalCards: number;
  rainScore: number;
  quizScore: number;
  totalQuiz: number;
}

interface CoursePricingMeta {
  id?: string;
  title?: string;
  priceInr: number;
  originalPriceInr: number;
}

export default function MicroPacksHubPage() {
  const [packs, setPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [progressBySlug, setProgressBySlug] = useState<Record<string, PackLocalProgress>>({});
  const [hasPurchased, setHasPurchased] = useState(false);
  const [courseMeta, setCourseMeta] = useState<CoursePricingMeta>({
    priceInr: 499,
    originalPriceInr: 1499,
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/micro-packs").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/course/catalog").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([packsRes, catalogRes]) => {
        if (!active) return;
        if (Array.isArray(packsRes?.packs) && packsRes.packs.length > 0) {
          setPacks(packsRes.packs);
        }
        if (catalogRes) {
          setHasPurchased(Boolean(catalogRes.hasPurchased));
          if (catalogRes.course) {
            setCourseMeta({
              id: catalogRes.course.id,
              title: catalogRes.course.title,
              priceInr: catalogRes.course.priceInr || 499,
              originalPriceInr: catalogRes.course.originalPriceInr || 1499,
            });
          }
        }
      })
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
      pageSubtitle="Part of Your Course · 9:16 Mobile E-Book · Flashcards · Quiz · Analysis"
      backHref="/dashboard?tab=courses"
      backLabel="Courses"
      rightSlot={
        !hasPurchased ? (
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:from-[#141B5E] hover:to-[#2563EB] text-[#141B5E] hover:text-white px-3.5 py-1.5 text-xs font-extrabold shadow-xs transition-all cursor-pointer"
          >
            <Crown className="h-3.5 w-3.5 fill-current" />
            <span>Buy Premium</span>
            <span className="hidden sm:inline font-mono">₹{courseMeta.priceInr}</span>
          </button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {/* Clean InstantKA Hero Header */}
        <header className="rounded-[28px] bg-gradient-to-r from-[#141B5E] via-[#1D3B8B] to-[#2563EB] text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-1 text-xs font-extrabold">
                  <Sparkles className="h-3.5 w-3.5" /> 9:16 Mobile-First Micro E-Books
                </span>
                {hasPurchased ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2.5 py-1 text-[11px] font-bold">
                    <Crown className="h-3 w-3" /> Premium Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 text-[#141B5E] px-2.5 py-1 text-[11px] font-extrabold">
                    <Crown className="h-3 w-3" /> Included in Premium Course
                  </span>
                )}
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
                E-Book · Flashcards · Quiz · Analysis
              </h1>
              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                Simple, mobile-first 9:16 study packs built for Kerala PSC &amp; competitive exams —
                read or listen on the go, revise with flashcards, take quick quizzes, and spot your
                strong &amp; weak areas.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 border border-white/15">
                <p className="text-[11px] text-blue-100/80 font-semibold">Total Packs</p>
                <p className="text-xl font-black text-white">{packs.length}</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm px-4 py-3 border border-white/15">
                <p className="text-[11px] text-blue-100/80 font-semibold">Format</p>
                <p className="text-xl font-black text-[#C9F269]">9:16</p>
              </div>
            </div>
          </div>
        </header>

        {/* Premium Unlock Banner when not purchased */}
        {!loading && !hasPurchased && (
          <div className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-amber-300/70 dark:border-amber-400/30 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-[#141B5E] flex items-center justify-center shrink-0">
                <Crown className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#141B5E] dark:text-white">
                  All Micro-Packs &amp; Course Features are part of InstantKA Premium
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try the Free Preview pack below, or unlock every Micro-Pack, Video Class, Mock Test &amp; Flashcard deck in one pass.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141B5E] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Crown className="h-3.5 w-3.5 text-amber-300" />
              Unlock Full Course — ₹{courseMeta.priceInr}
            </button>
          </div>
        )}

        {/* Subject filter chips + Search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  subjectFilter === subj
                    ? "bg-[#141B5E] dark:bg-[#2563EB] text-white shadow-xs"
                    : "bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-[#2563EB]"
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
              className="w-full h-9 pl-9 pr-8 rounded-full bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 text-xs text-[#181A1F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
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
                className="h-60 rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] animate-pulse"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-10 text-center space-y-3">
            <p className="font-serif text-xl font-bold text-[#141B5E] dark:text-white">
              No matching micro-packs found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search or selecting &ldquo;All&rdquo; subjects.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {visible.map((pack) => {
              const prog = progressBySlug[pack.slug];
              const isLocked = !hasPurchased && !pack.isFreePreview;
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
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-[#2563EB] dark:text-blue-300 font-bold">
                        {pack.subject}
                      </span>
                      <div className="flex items-center gap-2">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/30 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-extrabold">
                            <Lock className="h-2.5 w-2.5" /> PRO
                          </span>
                        ) : !hasPurchased && pack.isFreePreview ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-extrabold">
                            Free Preview
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                          <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes}m
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-400 font-medium truncate">
                        {pack.breadcrumb}
                      </p>
                      <h2 className="font-serif text-xl font-bold text-[#141B5E] dark:text-white group-hover:text-[#2563EB] transition-colors mt-0.5 line-clamp-2">
                        {pack.title}
                      </h2>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5">
                        <Volume2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                        {pack.slides.length} pages
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5">
                        <Layers className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        {pack.flashcards.length} cards
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5">
                        <HelpCircle className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                        {pack.quiz.length} quiz
                      </span>
                    </div>

                    {prog && !isLocked && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                          <span>Progress</span>
                          <span className="text-[#2563EB] dark:text-[#C9F269] font-bold">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#141B5E] to-[#2563EB]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-white/[0.03] border-t border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    {isLocked ? (
                      <>
                        <span className="text-xs text-amber-700 dark:text-amber-300 font-semibold">
                          Premium Course Pack
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#141B5E] dark:text-amber-300 shrink-0">
                          <Lock className="h-3.5 w-3.5" /> Unlock
                        </span>
                      </>
                    ) : (
                      <>
                        {prog ? (
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            {prog.remembered}/{prog.totalCards} cards · Quiz {prog.quizScore}/
                            {prog.totalQuiz}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500 font-medium">Ready to start</span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] dark:text-[#C9F269] shrink-0">
                          Open Pack <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </>
                    )}
                  </div>
                </>
              );

              if (isLocked) {
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="group h-full text-left rounded-[26px] bg-white dark:bg-[#121A2B] border border-amber-300/60 dark:border-amber-400/25 hover:border-[#2563EB] shadow-xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all cursor-pointer"
                  >
                    {cardInner}
                  </button>
                );
              }

              return (
                <Link
                  key={pack.id}
                  href={`/packs/${pack.slug}`}
                  className="group h-full rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] hover:border-[#2563EB] shadow-xs hover:shadow-md overflow-hidden flex flex-col justify-between transition-all"
                >
                  {cardInner}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        priceInr={courseMeta.priceInr}
        originalPriceInr={courseMeta.originalPriceInr}
        courseId={courseMeta.id}
        courseTitle={courseMeta.title}
      />
    </StudentDockShell>
  );
}
