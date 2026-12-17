"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Home,
  Info,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Menu,
  PlayCircle,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  User,
  X,
  XCircle,
} from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import { microgkStrings as S } from "@/config/microgk-strings";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { SEED_MODULES, SEED_QUESTIONS, type MicroGkModule } from "@/lib/microgk-seed";
import {
  getDueRevisionQuestionIds,
  getOrCreateGuestState,
  type GuestState,
} from "@/lib/microgk-guest";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";

type MobileTab = "home" | "course" | "practice" | "revision" | "profile";

interface ProgressEntry {
  watchedSeconds: number;
  watchedPercent: number;
  completed: boolean;
  lastEbookPage: number;
}

interface AnnouncementData {
  id: string;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
}

interface PurchaseData {
  id: string;
  amountInr: number;
  status: string;
  purchasedAt: string;
  expiresAt: string;
}

export function MicroGkMobileApp() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<MobileTab>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasCourseAccess, setHasCourseAccess] = useState(false);
  const [hasMicroGkAccess, setHasMicroGkAccess] = useState(false);
  const [purchase, setPurchase] = useState<PurchaseData | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressEntry>>({});
  const [announcement, setAnnouncement] = useState<AnnouncementData | null>(null);

  const [modules, setModules] = useState<MicroGkModule[]>(SEED_MODULES);
  const [hasTop500Questions, setHasTop500Questions] = useState(false);
  const [mockCount, setMockCount] = useState<number>(0);

  const [guestState, setGuestState] = useState<GuestState | null>(null);
  const [serverDueIds, setServerDueIds] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const localGuest = getOrCreateGuestState();
      setGuestState(localGuest);

      const [catalogRes, modulesRes, accessRes, dueRes, mocksRes] = await Promise.all([
        fetch("/api/course/catalog").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch("/api/microgk/modules").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch("/api/microgk/access").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`/api/microgk/revision/due?anonId=${encodeURIComponent(localGuest.anonId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch("/api/mock-tests").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      if (!catalogRes && !modulesRes) {
        setErrorMsg(S.states.errorTitle);
        return;
      }

      if (catalogRes) {
        setCourse(catalogRes.course || null);
        setHasCourseAccess(Boolean(catalogRes.hasPurchased));
        setPurchase(catalogRes.purchase || null);
        setProgressMap(catalogRes.progressMap || {});
        setAnnouncement(catalogRes.activeAnnouncement || null);
      }

      if (modulesRes) {
        if (Array.isArray(modulesRes.modules) && modulesRes.modules.length > 0) {
          setModules(modulesRes.modules);
        }
        setHasTop500Questions(Boolean(modulesRes.hasTop500Questions));
      }

      if (accessRes) {
        setHasMicroGkAccess(Boolean(accessRes.hasFullAccess));
      }

      if (Array.isArray(dueRes?.dueQuestionIds)) {
        setServerDueIds(dueRes.dueQuestionIds);
      }

      if (Array.isArray(mocksRes?.mocks)) {
        setMockCount(mocksRes.mocks.length);
      }
    } catch {
      setErrorMsg(S.states.errorTitle);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hasFullAccess = hasCourseAccess || hasMicroGkAccess;
  const firstName = user?.name?.split(" ")[0] || S.header.guestName;

  const allParts = useMemo(
    () => (course ? course.chapters.flatMap((c) => c.parts) : []),
    [course]
  );
  const completedCount = allParts.filter((p) => progressMap[p.id]?.completed).length;
  const totalParts = allParts.length;
  const progressPct = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;
  const resumePart = allParts.find((p) => !progressMap[p.id]?.completed) ?? allParts[0] ?? null;

  const localDueIds = guestState ? getDueRevisionQuestionIds(guestState) : [];
  const dueIds = Array.from(new Set([...localDueIds, ...serverDueIds]));

  const attemptedEntries = useMemo(() => {
    if (!guestState) return [];
    return Object.values(guestState.attempts);
  }, [guestState]);

  const rightAttempts = attemptedEntries.filter((a) => a.isCorrect === true || a.recallStatus === "knew");
  const wrongAttempts = attemptedEntries.filter((a) => a.isCorrect === false || a.recallStatus === "missed");

  const questionTitleById = (id: string) => {
    const found = SEED_QUESTIONS.find((q) => q.id === id);
    return found ? found.questionText : id;
  };

  // 4x2 Icon Grid — strictly hide Top 500 when no real Top 500 questions exist
  const gridItems: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    locked?: boolean;
  }> = [
    {
      id: "videos",
      label: S.grid.videoClasses,
      icon: PlayCircle,
      action: () => setTab("course"),
    },
    {
      id: "ebook",
      label: S.grid.ebook,
      icon: BookOpen,
      action: () => router.push("/packs"),
    },
    {
      id: "quizzes",
      label: S.grid.quizzes,
      icon: HelpCircle,
      action: () => router.push(`/try/${microgkConfig.defaultModuleSlug}`),
    },
    {
      id: "mocks",
      label: S.grid.mockTests,
      icon: ClipboardCheck,
      action: () => (hasFullAccess ? router.push("/mock-tests") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
    },
    {
      id: "flashcards",
      label: S.grid.flashcards,
      icon: Layers,
      action: () => (hasFullAccess ? router.push("/flashcards") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
    },
    {
      id: "revision",
      label: S.grid.revision,
      icon: CalendarClock,
      action: () => setTab("revision"),
    },
    {
      id: "pdfs",
      label: S.grid.pdfs,
      icon: FileText,
      action: () => setTab("course"),
      locked: !hasFullAccess,
    },
    ...(hasTop500Questions
      ? [
          {
            id: "top500",
            label: S.grid.top500,
            icon: Sparkles,
            action: () => (hasFullAccess ? router.push("/topics") : setCheckoutOpen(true)),
            locked: !hasFullAccess,
          },
        ]
      : []),
  ];

  const todaysCards = useMemo(() => {
    const fromModules = modules.map((m) => ({
      id: m.id,
      badge: m.periodLabel,
      title: m.title,
      sub: m.subtitle,
      free: m.isFreeSample,
      href: m.isFreeSample ? `/try/${m.slug}` : `/learn/${m.slug}`,
    }));
    return fromModules;
  }, [modules]);

  const freeSampleModules = modules.filter((m) => m.isFreeSample);

  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex flex-col"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      {/* 1. HEADER: Menu · Hello [Name/Guest] · Notifications */}
      <header className="sticky top-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-md border-b border-[#14382C]/10">
        <div className="h-14 px-3 flex items-center justify-between gap-2 max-w-[480px] mx-auto w-full">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={S.header.openMenuAria}
            className="h-12 w-12 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] shrink-0 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22] leading-none">
              {microgkConfig.brandName}
            </p>
            <p className="text-base font-bold text-[#14382C] truncate leading-snug">
              {S.header.helloPrefix} {firstName}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label={S.header.notificationsAria}
            className="relative h-12 w-12 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] shrink-0 cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {announcement && (
              <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#A54B22]" />
            )}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main
        className={`flex-1 w-full max-w-[480px] mx-auto px-4 pt-4 space-y-5 ${
          hasFullAccess ? "pb-24" : "pb-40"
        }`}
      >
        {loading ? (
          <div className="space-y-4 animate-pulse" aria-busy="true">
            <div className="h-36 rounded-3xl bg-[#ECE4D0]" />
            <div className="h-20 rounded-2xl bg-[#ECE4D0]" />
            <div className="grid grid-cols-4 gap-2.5">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-[#ECE4D0]" />
              ))}
            </div>
          </div>
        ) : errorMsg ? (
          <div className="rounded-3xl bg-[#ECE4D0] border border-[#14382C]/15 p-6 text-center space-y-3">
            <p className="text-base font-bold text-[#14382C]">{errorMsg}</p>
            <button
              type="button"
              onClick={loadData}
              className="min-h-[48px] px-5 rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" /> {S.states.errorRetry}
            </button>
          </div>
        ) : (
          <>
            {/* ═══════════════ TAB 1: HOME ═══════════════ */}
            {tab === "home" && (
              <>
                {/* 2. COURSE CARD: Progress + Continue Learning */}
                <section className="rounded-3xl bg-[#14382C] text-[#F6F0E3] p-5 space-y-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#E6A63A]">
                        {S.courseCard.badge}
                      </span>
                      <h1
                        className="text-xl font-bold leading-snug"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {course?.title || S.courseCard.title}
                      </h1>
                      <p className="text-sm text-[#F6F0E3]/80">{S.courseCard.subtitle}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#A9C4AA]">{S.courseCard.progressLabel}</span>
                      <span className="text-[#F6F0E3]">
                        {progressPct}% {totalParts > 0 ? `(${completedCount}/${totalParts})` : ""}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#A9C4AA] transition-all"
                        style={{ width: `${Math.max(4, progressPct)}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    href={
                      hasFullAccess && resumePart
                        ? `/course/${resumePart.id}`
                        : `/try/${microgkConfig.defaultModuleSlug}`
                    }
                    className="w-full min-h-[48px] rounded-2xl bg-[#F6F0E3] text-[#14382C] text-base font-semibold flex items-center justify-center gap-2"
                  >
                    {hasFullAccess ? S.courseCard.continueCta : S.courseCard.startSampleCta}
                    <ArrowRight className="h-4 w-4 text-[#A54B22]" />
                  </Link>
                </section>

                {/* 3. ONE OFFER BANNER: Full Access ₹99/year */}
                {!hasFullAccess && (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full text-left rounded-2xl bg-[#ECE4D0] border border-[#A54B22]/30 p-4 flex items-center justify-between gap-3 min-h-[68px] cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22]">
                        {S.offerBanner.kicker}
                      </p>
                      <p className="text-base font-bold text-[#14382C] leading-snug">
                        {S.offerBanner.title}
                      </p>
                      <p className="text-xs text-[#14382C]/75 leading-snug">
                        {S.offerBanner.subtitle}
                      </p>
                    </div>
                    <span className="min-h-[48px] px-4 rounded-xl bg-[#A54B22] text-[#F6F0E3] text-xs font-bold inline-flex items-center shrink-0">
                      {S.offerBanner.cta}
                    </span>
                  </button>
                )}

                {/* 4. 4x2 ICON GRID (strictly backend-backed items) */}
                <section aria-label="Study tools" className="grid grid-cols-4 gap-2">
                  {gridItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.action}
                        className="relative min-h-[80px] rounded-2xl bg-[#ECE4D0] border border-[#14382C]/10 px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.98] transition-transform"
                      >
                        {item.locked && (
                          <Lock className="h-3 w-3 text-[#A54B22] absolute top-2 right-2" />
                        )}
                        <span className="h-9 w-9 rounded-xl bg-[#14382C]/10 text-[#14382C] flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-[11px] font-semibold text-[#14382C] leading-tight line-clamp-2">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </section>

                {/* 5. TODAY'S CURRENT AFFAIRS (Horizontal Cards) */}
                <section className="space-y-2.5">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h2
                        className="text-lg font-bold text-[#14382C]"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {S.sections.todaysCaTitle}
                      </h2>
                      <p className="text-xs text-[#14382C]/70">{S.sections.todaysCaSubtitle}</p>
                    </div>
                    <Link
                      href="/topics"
                      className="text-xs font-bold text-[#A54B22] min-h-[36px] inline-flex items-center shrink-0"
                    >
                      {S.sections.seeAll} →
                    </Link>
                  </div>

                  {todaysCards.length === 0 ? (
                    <div className="rounded-2xl bg-[#ECE4D0] p-4 text-sm text-[#14382C]/75">
                      {S.sections.todaysCaEmpty}
                    </div>
                  ) : (
                    <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4 snap-x">
                      {todaysCards.map((card) => {
                        const unlocked = card.free || hasFullAccess;
                        if (unlocked) {
                          return (
                            <Link
                              key={card.id}
                              href={card.href}
                              className="snap-start shrink-0 w-[235px] rounded-2xl bg-white border border-[#14382C]/12 p-4 flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22]">
                                  {card.badge}
                                </span>
                                <h3
                                  className="text-base font-bold text-[#14382C] leading-snug line-clamp-2"
                                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                                >
                                  {card.title}
                                </h3>
                                <p className="text-xs text-[#14382C]/70 line-clamp-2">
                                  {card.sub}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-[#14382C] inline-flex items-center gap-1">
                                Open <ArrowRight className="h-3.5 w-3.5 text-[#A54B22]" />
                              </span>
                            </Link>
                          );
                        }
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => setCheckoutOpen(true)}
                            className="snap-start shrink-0 w-[235px] text-left rounded-2xl bg-[#ECE4D0]/70 border border-[#14382C]/10 p-4 flex flex-col justify-between gap-3 cursor-pointer"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14382C]/60">
                                  {card.badge}
                                </span>
                                <Lock className="h-3.5 w-3.5 text-[#A54B22] shrink-0" />
                              </div>
                              <h3
                                className="text-base font-bold text-[#14382C] leading-snug line-clamp-2"
                                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                              >
                                {card.title}
                              </h3>
                              <p className="text-xs text-[#14382C]/65 line-clamp-2">{card.sub}</p>
                            </div>
                            <span className="text-xs font-bold text-[#A54B22]">
                              Unlock Full Access
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 6. FREE SAMPLE CARDS (No Login Required) */}
                <section className="space-y-2.5">
                  <div>
                    <h2
                      className="text-lg font-bold text-[#14382C]"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {S.sections.freeSampleTitle}
                    </h2>
                    <p className="text-xs text-[#14382C]/70">{S.sections.freeSampleSubtitle}</p>
                  </div>

                  <div className="space-y-2.5">
                    {freeSampleModules.map((mod) => (
                      <Link
                        key={mod.id}
                        href={`/try/${mod.slug}`}
                        className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/15 p-4 flex items-center justify-between gap-3 min-h-[76px]"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22]">
                            Free sample · No login
                          </span>
                          <h3
                            className="text-base font-bold text-[#14382C] leading-snug"
                            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                          >
                            {mod.title}
                          </h3>
                          <p className="text-xs text-[#14382C]/75">{mod.subtitle}</p>
                        </div>
                        <span className="min-h-[44px] px-3.5 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                          {S.sections.freeSampleCta} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* ═══════════════ TAB 2: COURSE (Chapters > Parts + E-Book) ═══════════════ */}
            {tab === "course" && (
              <section className="space-y-4">
                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.courseScreen.title}
                  </h1>
                  <p className="text-sm text-[#14382C]/75 mt-0.5">{S.courseScreen.subtitle}</p>
                </div>

                {!course || course.chapters.length === 0 ? (
                  <div className="rounded-2xl bg-[#ECE4D0] p-6 text-center text-sm text-[#14382C]/75">
                    {S.courseScreen.noChapters}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {course.chapters.map((ch) => (
                      <div
                        key={ch.id}
                        className="rounded-2xl bg-white border border-[#14382C]/12 overflow-hidden"
                      >
                        <div className="px-4 py-3 bg-[#ECE4D0] border-b border-[#14382C]/10">
                          <h2 className="text-base font-bold text-[#14382C]">{ch.title}</h2>
                        </div>
                        <div className="divide-y divide-[#14382C]/10">
                          {ch.parts.map((pt) => {
                            const unlocked = pt.isFreePreview || hasFullAccess;
                            const done = Boolean(progressMap[pt.id]?.completed);
                            if (unlocked) {
                              return (
                                <Link
                                  key={pt.id}
                                  href={`/course/${pt.id}`}
                                  className="px-4 py-3.5 flex items-center justify-between gap-3 min-h-[64px]"
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <span className="h-9 w-9 rounded-xl bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0 mt-0.5">
                                      {done ? (
                                        <CheckCircle2 className="h-4 w-4 text-[#A9C4AA]" />
                                      ) : (
                                        <PlayCircle className="h-4 w-4" />
                                      )}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-sm font-bold text-[#14382C] leading-snug">
                                        {pt.title}
                                      </p>
                                      <p className="text-xs text-[#14382C]/70 mt-0.5">
                                        {Math.max(1, Math.round(pt.durationSeconds / 60))} min ·{" "}
                                        {pt.ebookPagesCount} slides ({S.courseScreen.ebookBadge})
                                      </p>
                                    </div>
                                  </div>
                                  {pt.isFreePreview && !hasFullAccess && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#A9C4AA]/40 text-[#14382C] text-[11px] font-bold shrink-0">
                                      {S.courseScreen.freeBadge}
                                    </span>
                                  )}
                                </Link>
                              );
                            }

                            return (
                              <button
                                key={pt.id}
                                type="button"
                                onClick={() => setCheckoutOpen(true)}
                                className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 min-h-[64px] cursor-pointer"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <span className="h-9 w-9 rounded-xl bg-[#ECE4D0] text-[#14382C]/70 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#14382C]/80 leading-snug">
                                      {pt.title}
                                    </p>
                                    <p className="text-xs text-[#14382C]/60 mt-0.5">
                                      {Math.max(1, Math.round(pt.durationSeconds / 60))} min ·{" "}
                                      {pt.ebookPagesCount} slides
                                    </p>
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded-full bg-[#F5DDD1] text-[#A54B22] text-[11px] font-bold shrink-0">
                                  {S.courseScreen.lockedBadge}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ═══════════════ TAB 3: PRACTICE ═══════════════ */}
            {tab === "practice" && (
              <section className="space-y-4">
                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.practiceScreen.title}
                  </h1>
                  <p className="text-sm text-[#14382C]/75 mt-0.5">{S.practiceScreen.subtitle}</p>
                </div>

                <div className="space-y-3">
                  <Link
                    href={`/try/${microgkConfig.defaultModuleSlug}`}
                    className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/15 p-4 flex items-center justify-between gap-3 min-h-[76px]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-11 w-11 rounded-xl bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
                        <HelpCircle className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#14382C]">
                          {S.practiceScreen.quizzesTitle}
                        </p>
                        <p className="text-xs text-[#14382C]/75">{S.practiceScreen.quizzesDesc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#A54B22] shrink-0" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => (hasFullAccess ? router.push("/mock-tests") : setCheckoutOpen(true))}
                    className="w-full text-left rounded-2xl bg-white border border-[#14382C]/12 p-4 flex items-center justify-between gap-3 min-h-[76px] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-11 w-11 rounded-xl bg-[#ECE4D0] text-[#14382C] flex items-center justify-center shrink-0">
                        <ClipboardCheck className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#14382C]">
                          {S.practiceScreen.mocksTitle}
                          {mockCount > 0 ? ` (${mockCount})` : ""}
                        </p>
                        <p className="text-xs text-[#14382C]/70">{S.practiceScreen.mocksDesc}</p>
                      </div>
                    </div>
                    {hasFullAccess ? (
                      <ArrowRight className="h-4 w-4 text-[#A54B22] shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#A54B22] shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => (hasFullAccess ? router.push("/flashcards") : setCheckoutOpen(true))}
                    className="w-full text-left rounded-2xl bg-white border border-[#14382C]/12 p-4 flex items-center justify-between gap-3 min-h-[76px] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-11 w-11 rounded-xl bg-[#ECE4D0] text-[#14382C] flex items-center justify-center shrink-0">
                        <Layers className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#14382C]">
                          {S.practiceScreen.flashcardsTitle}
                        </p>
                        <p className="text-xs text-[#14382C]/70">
                          {S.practiceScreen.flashcardsDesc}
                        </p>
                      </div>
                    </div>
                    {hasFullAccess ? (
                      <ArrowRight className="h-4 w-4 text-[#A54B22] shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#A54B22] shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab("revision")}
                    className="w-full text-left rounded-2xl bg-white border border-[#14382C]/12 p-4 flex items-center justify-between gap-3 min-h-[76px] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-11 w-11 rounded-xl bg-[#ECE4D0] text-[#14382C] flex items-center justify-center shrink-0">
                        <CalendarClock className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#14382C]">
                          {S.practiceScreen.revisionTitle}
                        </p>
                        <p className="text-xs text-[#14382C]/70">
                          {S.practiceScreen.revisionDesc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#A54B22] shrink-0" />
                  </button>
                </div>
              </section>
            )}

            {/* ═══════════════ SUB-SCREEN: REVISION (3 & 7 DAYS) ═══════════════ */}
            {tab === "revision" && (
              <section className="space-y-4">
                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.revisionScreen.title}
                  </h1>
                  <p className="text-sm text-[#14382C]/75 mt-0.5">{S.revisionScreen.subtitle}</p>
                </div>

                {dueIds.length > 0 && (
                  <div className="rounded-2xl bg-[#E6A63A]/20 border border-[#E6A63A]/50 p-4 space-y-2.5">
                    <p className="text-sm font-bold text-[#A54B22]">
                      {S.revisionScreen.dueToday} ({dueIds.length})
                    </p>
                    <Link
                      href={`/try/${microgkConfig.defaultModuleSlug}`}
                      className="w-full min-h-[48px] rounded-xl bg-[#14382C] text-[#F6F0E3] text-sm font-semibold flex items-center justify-center gap-2"
                    >
                      {S.revisionScreen.reviseNow} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}

                {attemptedEntries.length === 0 ? (
                  <div className="rounded-2xl bg-[#ECE4D0] p-6 text-center space-y-3">
                    <p className="text-sm text-[#14382C]/80">{S.revisionScreen.empty}</p>
                    <Link
                      href={`/try/${microgkConfig.defaultModuleSlug}`}
                      className="inline-flex min-h-[48px] px-5 rounded-xl bg-[#14382C] text-[#F6F0E3] text-sm font-semibold items-center gap-2"
                    >
                      {S.courseCard.startSampleCta} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {wrongAttempts.length > 0 && (
                      <div className="space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#A54B22]">
                          {S.revisionScreen.wrongAnswers} ({wrongAttempts.length})
                        </h2>
                        {wrongAttempts.map((a) => (
                          <div
                            key={a.questionId}
                            className="rounded-2xl bg-[#F5DDD1] border border-[#A54B22]/25 p-3.5 flex items-start gap-2.5"
                          >
                            <XCircle className="h-4 w-4 text-[#A54B22] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#14382C]">
                                {questionTitleById(a.questionId)}
                              </p>
                              <p className="text-xs text-[#A54B22] mt-0.5">
                                Next revision:{" "}
                                {new Date(a.nextRevisionAt).toLocaleDateString("en-IN")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {rightAttempts.length > 0 && (
                      <div className="space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#14382C]/75">
                          {S.revisionScreen.rightAnswers} ({rightAttempts.length})
                        </h2>
                        {rightAttempts.map((a) => (
                          <div
                            key={a.questionId}
                            className="rounded-2xl bg-[#A9C4AA]/30 border border-[#14382C]/15 p-3.5 flex items-start gap-2.5"
                          >
                            <CheckCircle2 className="h-4 w-4 text-[#14382C] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#14382C]">
                                {questionTitleById(a.questionId)}
                              </p>
                              <p className="text-xs text-[#14382C]/70 mt-0.5">
                                Next revision:{" "}
                                {new Date(a.nextRevisionAt).toLocaleDateString("en-IN")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ═══════════════ TAB 4: PROFILE ═══════════════ */}
            {tab === "profile" && (
              <section className="space-y-4">
                <h1
                  className="text-2xl font-bold text-[#14382C]"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  {S.profileScreen.title}
                </h1>

                <div className="rounded-2xl bg-white border border-[#14382C]/12 p-4 space-y-2">
                  <p className="text-lg font-bold text-[#14382C]">
                    {user?.name || S.header.guestName}
                  </p>
                  <p className="text-xs font-medium text-[#14382C]/70">
                    {hasFullAccess ? S.profileScreen.paidStatus : S.profileScreen.guestStatus}
                  </p>
                  {purchase?.expiresAt && (
                    <p className="text-xs text-[#A54B22] font-semibold">
                      Valid until {new Date(purchase.expiresAt).toLocaleDateString("en-IN")}
                    </p>
                  )}
                </div>

                {!hasFullAccess && (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold cursor-pointer"
                  >
                    {S.profileScreen.unlockCta}
                  </button>
                )}

                <div className="rounded-2xl bg-white border border-[#14382C]/12 divide-y divide-[#14382C]/10 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setTab("revision")}
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <TrendingUp className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.progress}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/50" />
                  </button>
                  <Link
                    href="/contact"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <HelpCircle className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.help}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/50" />
                  </Link>
                  <Link
                    href="/about"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Info className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.about}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/50" />
                  </Link>
                  {user ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        router.push("/login");
                      }}
                      className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#A54B22] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-3">
                        <LogOut className="h-4 w-4" /> {S.sideMenu.logout}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                    >
                      <span className="inline-flex items-center gap-3">
                        <LogIn className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.login}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#14382C]/50" />
                    </Link>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* STICKY UNLOCK BAR (above 4-tab Bottom Nav when unpaid) */}
      {!hasFullAccess && (
        <div className="fixed bottom-[64px] inset-x-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-md border-t border-[#14382C]/10 px-4 py-2">
          <div className="max-w-[480px] mx-auto">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full min-h-[48px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-[#E6A63A]" />
              {S.stickyBar.cta}
            </button>
          </div>
        </div>
      )}

      {/* 4-TAB BOTTOM NAVIGATION: Home, Course, Practice, Profile */}
      <nav
        aria-label="Primary mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#F6F0E3]/98 backdrop-blur-md border-t border-[#14382C]/12 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-[480px] mx-auto grid grid-cols-4 h-16 px-2">
          {(
            [
              { id: "home", label: S.bottomNav.home, icon: Home },
              { id: "course", label: S.bottomNav.course, icon: BookOpen },
              { id: "practice", label: S.bottomNav.practice, icon: ClipboardCheck },
              { id: "profile", label: S.bottomNav.profile, icon: User },
            ] as Array<{
              id: MobileTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }>
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id || (item.id === "practice" && tab === "revision");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  active ? "text-[#14382C] font-bold" : "text-[#14382C]/55 font-medium"
                }`}
              >
                <span
                  className={`h-7 px-3 rounded-full flex items-center justify-center ${
                    active ? "bg-[#14382C] text-[#F6F0E3]" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* SIDE MENU DRAWER: My Purchases, Progress, Help, About, Login/Logout */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Side menu"
        >
          <div className="w-[280px] max-w-[82vw] h-full bg-[#F6F0E3] text-[#14382C] p-5 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span
                  className="text-xl font-bold"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  <span>{microgkConfig.brandPrefix}</span>
                  <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="h-12 w-12 -mr-2 rounded-xl flex items-center justify-center text-[#14382C] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setTab("profile");
                  }}
                  className="w-full min-h-[48px] px-3 rounded-xl hover:bg-[#ECE4D0] flex items-center gap-3 text-base font-semibold cursor-pointer"
                >
                  <ShoppingBag className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.myPurchases}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setTab("revision");
                  }}
                  className="w-full min-h-[48px] px-3 rounded-xl hover:bg-[#ECE4D0] flex items-center gap-3 text-base font-semibold cursor-pointer"
                >
                  <TrendingUp className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.progress}
                </button>
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="w-full min-h-[48px] px-3 rounded-xl hover:bg-[#ECE4D0] flex items-center gap-3 text-base font-semibold"
                >
                  <HelpCircle className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.help}
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMenuOpen(false)}
                  className="w-full min-h-[48px] px-3 rounded-xl hover:bg-[#ECE4D0] flex items-center gap-3 text-base font-semibold"
                >
                  <Info className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.about}
                </Link>
              </nav>
            </div>

            <div className="pt-4 border-t border-[#14382C]/10">
              {user ? (
                <button
                  type="button"
                  onClick={async () => {
                    setMenuOpen(false);
                    await logout();
                    router.push("/login");
                  }}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#F5DDD1] text-[#A54B22] flex items-center gap-3 text-base font-semibold cursor-pointer"
                >
                  <LogOut className="h-5 w-5" /> {S.sideMenu.logout}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#14382C] text-[#F6F0E3] flex items-center justify-center gap-2 text-base font-semibold"
                >
                  <LogIn className="h-5 w-5" /> {S.sideMenu.login}
                </Link>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            className="flex-1"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      )}

      {/* NOTIFICATIONS SHEET */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label={S.header.notificationsTitle}
        >
          <div className="w-full max-w-[480px] rounded-t-3xl bg-[#F6F0E3] text-[#14382C] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2
                className="text-xl font-bold"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {S.header.notificationsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Close notifications"
                className="h-12 w-12 -mr-2 rounded-xl flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {announcement ? (
              <div className="rounded-2xl bg-[#ECE4D0] p-4 space-y-1.5">
                <p className="text-base font-bold text-[#14382C]">{announcement.title}</p>
                <p className="text-sm text-[#14382C]/80">{announcement.message}</p>
              </div>
            ) : (
              <p className="text-sm text-[#14382C]/70 py-4 text-center">
                {S.header.notificationsEmpty}
              </p>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT BOTTOM SHEET */}
      <MicroGkCheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        hasTop500Questions={hasTop500Questions}
        onUnlocked={loadData}
      />
    </div>
  );
}
