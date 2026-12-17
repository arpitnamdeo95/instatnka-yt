"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  HelpCircle,
  Home,
  Info,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  PlayCircle,
  RefreshCw,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  User,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { microgkConfig } from "@/config/microgk";
import { microgkStrings as S } from "@/config/microgk-strings";
import type { SingleCourseData } from "@/lib/course-data";
import type { MicroTopicPack } from "@/lib/micro-packs";
import {
  getOrCreateGuestState,
  type GuestQuestionProgress,
} from "@/lib/microgk-guest";
import { SEED_QUESTIONS } from "@/lib/microgk-seed";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";
import { ExamCountdownWidget } from "@/components/dashboard/ExamCountdownWidget";
import { AvatarArtwork } from "@/components/ui/UserAvatar";
import { ProfileAvatarCard } from "@/components/auth/ProfileAvatarCard";

type MobileTab = "home" | "course" | "practice" | "profile" | "revision";
type CourseSubTab = "chapters" | "packs";
type LessonFilter = "all" | "active" | "saved" | "done";
type FontScale = "normal" | "large" | "xlarge";

function triggerHaptic(pattern: number | number[] = 10) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported browsers
    }
  }
}

interface ModuleItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  periodLabel: string;
  isFreeSample: boolean;
  questionCount: number;
  locked: boolean;
}

interface CatalogProgress {
  partId: string;
  watchedPercent: number;
  completed: boolean;
}

interface AnnouncementData {
  id?: string;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
}

interface RevisionDueItem {
  questionId: string;
  isCorrect: boolean;
  nextRevisionAt: string;
  questionText?: string;
}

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

export function MicroGkMobileApp() {
  const router = useRouter();
  const { user, logout, openProfileModal } = useAuth();

  const [tab, setTab] = useState<MobileTab>("home");
  const [courseSubTab, setCourseSubTab] = useState<CourseSubTab>("chapters");
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>("all");
  const [lessonSearch, setLessonSearch] = useState("");
  const [packSubject, setPackSubject] = useState("All");

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offlineMode, setOfflineMode] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>("normal");

  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasCourseAccess, setHasCourseAccess] = useState(false);
  const [purchaseExpiresAt, setPurchaseExpiresAt] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, CatalogProgress>>({});
  const [announcement, setAnnouncement] = useState<AnnouncementData | null>(null);

  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [hasMicroGkAccess, setHasMicroGkAccess] = useState(false);
  const [hasTop500Questions, setHasTop500Questions] = useState(false);
  const [mockTestsCount, setMockTestsCount] = useState<number | null>(null);

  const [packs, setPacks] = useState<ApiMicroPack[]>([]);
  const [packProgressBySlug, setPackProgressBySlug] = useState<Record<string, PackLocalProgress>>({});
  const [savedLessonIds, setSavedLessonIds] = useState<string[]>([]);

  const [revisionItems, setRevisionItems] = useState<RevisionDueItem[]>([]);
  const [localAttempts, setLocalAttempts] = useState<GuestQuestionProgress[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);

  const hasFullAccess = hasCourseAccess || hasMicroGkAccess;
  const livePriceInr =
    course && typeof course.priceInr === "number" && course.priceInr >= 1
      ? course.priceInr
      : microgkConfig.pricing.fullAccessInr;
  const userKey = user?.id || "guest";
  const firstName = user?.name?.trim().split(/\s+/)[0] || S.header.guestName;

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const guestState = getOrCreateGuestState();
      const guestId = guestState.anonId;
      const [catRes, modRes, packRes, mockRes, revRes] = await Promise.allSettled([
        fetch("/api/course/catalog", { cache: "no-store" }),
        fetch("/api/microgk/modules", { cache: "no-store" }),
        fetch("/api/micro-packs", { cache: "no-store" }),
        fetch("/api/mock-tests", { cache: "no-store" }),
        fetch(`/api/microgk/revision/due?guestId=${encodeURIComponent(guestId)}`, {
          cache: "no-store",
        }),
      ]);

      let anyOk = false;
      let loadedCourse: SingleCourseData | null = null;
      let loadedModules: ModuleItem[] = [];
      let loadedPacks: MicroTopicPack[] = [];

      if (catRes.status === "fulfilled" && catRes.value.ok) {
        anyOk = true;
        const data = await catRes.value.json();
        loadedCourse = data.course || null;
        setCourse(loadedCourse);
        setHasCourseAccess(Boolean(data.hasPurchased));
        setPurchaseExpiresAt(data.purchase?.expiresAt || null);
        setAnnouncement(data.activeAnnouncement || null);
        const map: Record<string, CatalogProgress> = {};
        if (Array.isArray(data.progress)) {
          for (const p of data.progress) {
            map[p.partId] = p;
          }
        }
        setProgressMap(map);
      }

      if (modRes.status === "fulfilled" && modRes.value.ok) {
        anyOk = true;
        const data = await modRes.value.json();
        loadedModules = Array.isArray(data.modules) ? data.modules : [];
        setModules(loadedModules);
        setHasMicroGkAccess(Boolean(data.hasPaidAccess));
        setHasTop500Questions(Boolean(data.hasTop500Questions));
      }

      if (packRes.status === "fulfilled" && packRes.value.ok) {
        anyOk = true;
        const data = await packRes.value.json();
        if (Array.isArray(data.packs)) {
          loadedPacks = data.packs;
          setPacks(loadedPacks);
        }
      }

      if (mockRes.status === "fulfilled" && mockRes.value.ok) {
        const data = await mockRes.value.json();
        const list = Array.isArray(data.tests) ? data.tests : Array.isArray(data) ? data : [];
        setMockTestsCount(list.length);
      }

      if (revRes.status === "fulfilled" && revRes.value.ok) {
        const data = await revRes.value.json();
        if (Array.isArray(data.due)) {
          setRevisionItems(data.due);
        }
      }

      setLocalAttempts(Object.values(guestState.attempts));

      if (anyOk) {
        setOfflineMode(false);
        try {
          localStorage.setItem(
            "microgk_offline_portal_v1",
            JSON.stringify({
              course: loadedCourse,
              modules: loadedModules,
              packs: loadedPacks,
              cachedAt: Date.now(),
            })
          );
        } catch {
          // ignore quota errors
        }
      } else {
        // Offline-ready fallback: restore last cached course, modules & packs
        try {
          const rawCache = localStorage.getItem("microgk_offline_portal_v1");
          if (rawCache) {
            const cached = JSON.parse(rawCache);
            if (cached.course) setCourse(cached.course);
            if (Array.isArray(cached.modules)) setModules(cached.modules);
            if (Array.isArray(cached.packs)) setPacks(cached.packs);
            setOfflineMode(true);
          } else {
            setErrorMsg(S.states.errorTitle);
          }
        } catch {
          setErrorMsg(S.states.errorTitle);
        }
      }
    } catch {
      try {
        const rawCache = localStorage.getItem("microgk_offline_portal_v1");
        if (rawCache) {
          const cached = JSON.parse(rawCache);
          if (cached.course) setCourse(cached.course);
          if (Array.isArray(cached.modules)) setModules(cached.modules);
          if (Array.isArray(cached.packs)) setPacks(cached.packs);
          setOfflineMode(true);
        } else {
          setErrorMsg(S.states.errorTitle);
        }
      } catch {
        setErrorMsg(S.states.errorTitle);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setNowMs(Date.now());
    try {
      const savedScale = localStorage.getItem("microgk_font_scale");
      if (savedScale === "normal" || savedScale === "large" || savedScale === "xlarge") {
        setFontScale(savedScale);
      }
    } catch {
      // ignore
    }
    void loadData();
  }, [loadData]);

  const cycleFontScale = () => {
    triggerHaptic(8);
    setFontScale((prev) => {
      const next: FontScale =
        prev === "normal" ? "large" : prev === "large" ? "xlarge" : "normal";
      try {
        localStorage.setItem("microgk_font_scale", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Sync saved lessons & pack local progress from localStorage (matches web portal keys)
  useEffect(() => {
    try {
      const rawSaved = localStorage.getItem(`instantka_watch_later_${userKey}`);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) setSavedLessonIds(parsed);
      }
    } catch {
      // ignore
    }
  }, [userKey]);

  useEffect(() => {
    const next: Record<string, PackLocalProgress> = {};
    for (const p of packs) {
      try {
        const raw = localStorage.getItem(`instantka_pack_progress_${p.slug}`);
        if (raw) next[p.slug] = JSON.parse(raw) as PackLocalProgress;
      } catch {
        // ignore
      }
    }
    setPackProgressBySlug(next);
  }, [packs]);

  const toggleSavedLesson = (partId: string) => {
    triggerHaptic(10);
    setSavedLessonIds((prev) => {
      const next = prev.includes(partId)
        ? prev.filter((id) => id !== partId)
        : [...prev, partId];
      try {
        localStorage.setItem(`instantka_watch_later_${userKey}`, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const allParts = useMemo(
    () => (course ? course.chapters.flatMap((c) => c.parts) : []),
    [course]
  );

  const totalParts = allParts.length;
  const totalSlides = useMemo(
    () => allParts.reduce((acc, p) => acc + (p.ebookPagesCount || 0), 0),
    [allParts]
  );
  const completedCount = useMemo(
    () => allParts.filter((p) => progressMap[p.id]?.completed).length,
    [allParts, progressMap]
  );
  const progressPct = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;

  const resumePart = useMemo(() => {
    if (!allParts.length) return null;
    const unfinished = allParts.find((p) => !progressMap[p.id]?.completed);
    return unfinished || allParts[0];
  }, [allParts, progressMap]);

  // Filtered chapters/parts for Course tab
  const filteredChapters = useMemo(() => {
    if (!course) return [];
    const q = lessonSearch.trim().toLowerCase();
    return course.chapters
      .map((ch) => {
        const parts = ch.parts.filter((pt) => {
          const isDone = Boolean(progressMap[pt.id]?.completed);
          if (lessonFilter === "done" && !isDone) return false;
          if (lessonFilter === "active" && isDone) return false;
          if (lessonFilter === "saved" && !savedLessonIds.includes(pt.id)) return false;
          if (q) {
            const hay = `${ch.title} ${pt.title}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        return { ...ch, parts };
      })
      .filter((ch) => ch.parts.length > 0);
  }, [course, lessonFilter, lessonSearch, progressMap, savedLessonIds]);

  // Filtered Micro-Packs
  const packSubjects = useMemo(
    () => ["All", ...Array.from(new Set(packs.map((p) => p.subject || "General")))],
    [packs]
  );
  const visiblePacks = useMemo(() => {
    if (packSubject === "All") return packs;
    return packs.filter((p) => (p.subject || "General") === packSubject);
  }, [packs, packSubject]);

  // Revision records
  const revisionRecords = useMemo(() => {
    if (revisionItems.length > 0) return revisionItems;
    return localAttempts.map((a) => ({
      questionId: a.questionId,
      isCorrect: Boolean(a.isCorrect),
      nextRevisionAt: a.nextRevisionAt,
    }));
  }, [revisionItems, localAttempts]);

  const dueToday = useMemo(() => {
    if (!nowMs) return [];
    return revisionRecords.filter((r) => new Date(r.nextRevisionAt).getTime() <= nowMs);
  }, [revisionRecords, nowMs]);

  const rightRecords = useMemo(
    () => revisionRecords.filter((r) => r.isCorrect),
    [revisionRecords]
  );
  const wrongRecords = useMemo(
    () => revisionRecords.filter((r) => !r.isCorrect),
    [revisionRecords]
  );

  const questionTitleById = (id: string) => {
    const found = SEED_QUESTIONS.find((q) => q.id === id);
    return found ? found.questionText : id;
  };

  // Full 4x2 Study Hubs & Tools Grid (8 balanced tiles + Top 500 when real questions exist)
  const gridItems: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    locked?: boolean;
    tone: string;
  }> = [
    {
      id: "packs",
      label: S.grid.microPacks,
      icon: Sparkles,
      action: () => router.push("/packs"),
      tone: "bg-[#14382C] text-[#E6A63A]",
    },
    {
      id: "videos",
      label: S.grid.videoClasses,
      icon: PlayCircle,
      action: () => {
        setCourseSubTab("chapters");
        setTab("course");
      },
      tone: "bg-[#14382C]/12 text-[#14382C]",
    },
    {
      id: "ebook",
      label: S.grid.ebook,
      icon: BookOpen,
      action: () => {
        setCourseSubTab("packs");
        setTab("course");
      },
      tone: "bg-[#A54B22]/12 text-[#A54B22]",
    },
    {
      id: "daily",
      label: S.grid.dailyQuiz,
      icon: Flame,
      action: () => router.push("/daily"),
      tone: "bg-[#E6A63A]/25 text-[#8A4E0B]",
    },
    {
      id: "mocks",
      label: S.grid.mockTests,
      icon: ClipboardCheck,
      action: () => (hasFullAccess ? router.push("/mock-tests") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
      tone: "bg-[#14382C]/10 text-[#14382C]",
    },
    {
      id: "flashcards",
      label: S.grid.flashcards,
      icon: Layers,
      action: () => (hasFullAccess ? router.push("/flashcards") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
      tone: "bg-[#14382C]/10 text-[#14382C]",
    },
    {
      id: "wordrain",
      label: S.grid.wordRain,
      icon: Gamepad2,
      action: () => (hasFullAccess ? router.push("/word-rain") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
      tone: "bg-[#14382C]/10 text-[#14382C]",
    },
    {
      id: "weak",
      label: S.grid.weakTopics,
      icon: AlertTriangle,
      action: () => (hasFullAccess ? router.push("/weak-topics") : setCheckoutOpen(true)),
      locked: !hasFullAccess,
      tone: "bg-[#A54B22]/12 text-[#A54B22]",
    },
    ...(hasTop500Questions
      ? [
          {
            id: "top500",
            label: S.grid.top500,
            icon: Crown,
            action: () => (hasFullAccess ? router.push("/topics") : setCheckoutOpen(true)),
            locked: !hasFullAccess,
            tone: "bg-[#E6A63A]/25 text-[#14382C]",
          },
        ]
      : []),
  ];

  const todaysCards = useMemo(
    () =>
      modules.map((m) => ({
        id: m.id,
        badge: m.periodLabel,
        title: m.title,
        sub: m.subtitle,
        free: m.isFreeSample,
        href: m.isFreeSample ? `/try/${m.slug}` : `/learn/${m.slug}`,
      })),
    [modules]
  );

  const freeSampleModules = modules.filter((m) => m.isFreeSample);

  const formattedExpiry = purchaseExpiresAt
    ? new Date(purchaseExpiresAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const rootFontSize =
    fontScale === "xlarge" ? "18px" : fontScale === "large" ? "17px" : "16px";
  const ringRadius = 25;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (Math.max(4, progressPct) / 100) * ringCirc;

  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex flex-col"
      style={{
        fontFamily: "var(--font-inter), system-ui, sans-serif",
        fontSize: rootFontSize,
      }}
    >
      {/* 1. HEADER: Menu · MICROGK + PRO/GUEST Pill + Hello [Name/Guest] · Aa · Notifications */}
      <header className="sticky top-0 z-30 bg-[#F6F0E3]/92 backdrop-blur-lg border-b border-[#14382C]/10 shadow-[0_2px_12px_rgba(20,56,44,0.04)]">
        <div className="h-14 px-2.5 flex items-center justify-between gap-1.5 max-w-[480px] mx-auto w-full">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setMenuOpen(true);
            }}
            aria-label={S.header.openMenuAria}
            className="h-12 w-12 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] active:scale-95 transition-transform shrink-0 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 flex-1 min-w-0">
            {user?.avatarId && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  openProfileModal();
                }}
                aria-label="Edit username and avatar"
                className="rounded-full ring-2 ring-[#E6A63A] shrink-0 cursor-pointer active:scale-95 transition-transform"
              >
                <AvatarArtwork avatarId={user.avatarId} className="h-9 w-9" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#A54B22] leading-none">
                  {microgkConfig.brandName}
                </p>
                {hasFullAccess ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#14382C] text-[#E6A63A] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider">
                    <Crown className="h-2.5 w-2.5 fill-current" /> {S.header.proBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-[#ECE4D0] border border-[#A54B22]/25 text-[#A54B22] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider">
                    {S.header.guestBadge}
                  </span>
                )}
                {offlineMode && (
                  <span className="inline-flex items-center rounded-full bg-[#14382C]/10 text-[#14382C] px-1.5 py-0.5 text-[9px] font-bold">
                    Offline
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-[#14382C] truncate leading-snug">
                {S.header.helloPrefix} {firstName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={cycleFontScale}
              aria-label="Adjust text size"
              title="Adjust text size"
              className="h-10 px-2.5 rounded-xl bg-[#ECE4D0]/85 border border-[#14382C]/10 text-[11px] font-extrabold text-[#14382C] active:scale-95 transition-transform cursor-pointer"
            >
              {fontScale === "normal" ? "Aa" : fontScale === "large" ? "Aa+" : "Aa++"}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setNotifOpen(true);
              }}
              aria-label={S.header.notificationsAria}
              className="relative h-12 w-12 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] active:scale-95 transition-transform shrink-0 cursor-pointer"
            >
              <Bell className="h-5 w-5" />
              {announcement && (
                <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#A54B22]" />
              )}
            </button>
          </div>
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
            <div className="h-40 rounded-3xl bg-[#ECE4D0]" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-20 rounded-2xl bg-[#ECE4D0]" />
              <div className="h-20 rounded-2xl bg-[#ECE4D0]" />
              <div className="h-20 rounded-2xl bg-[#ECE4D0]" />
            </div>
            <div className="h-24 rounded-3xl bg-[#ECE4D0]" />
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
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
                {/* LIVE ADMIN ANNOUNCEMENT BANNER */}
                {announcement && !dismissedBanner && (
                  <div className="rounded-2xl bg-gradient-to-r from-[#14382C] to-[#A54B22] p-3.5 text-[#F6F0E3] shadow-sm flex items-start gap-3">
                    <span className="h-9 w-9 rounded-xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center shrink-0 mt-0.5">
                      <Megaphone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-bold leading-snug">{announcement.title}</p>
                      <p className="text-xs text-[#F6F0E3]/85 leading-relaxed">
                        {announcement.message}
                      </p>
                      {announcement.ctaLabel && (
                        <Link
                          href={announcement.ctaHref || "/packs"}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F0E3] text-[#14382C] px-3 py-1 text-[11px] font-bold mt-1"
                        >
                          {announcement.ctaLabel} <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedBanner(true)}
                      aria-label="Dismiss announcement"
                      className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-white/15 shrink-0 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {/* 2. DYNAMIC HERO COURSE CARD (Editorial Progress Ring + Distinct PRO vs Guest) */}
                <section
                  className={`relative overflow-hidden rounded-[28px] p-5 space-y-4 shadow-[0_18px_40px_-18px_rgba(20,56,44,0.45)] ${
                    hasFullAccess
                      ? "bg-gradient-to-br from-[#14382C] via-[#1B4A3A] to-[#0E271E] border-2 border-[#E6A63A]/65 text-[#F6F0E3]"
                      : "bg-gradient-to-br from-[#14382C] via-[#194436] to-[#0F2A21] text-[#F6F0E3]"
                  }`}
                >
                  {/* Subtle decorative warm glows */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-[#E6A63A]/18 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#A54B22]/20 blur-2xl"
                  />

                  <div className="relative flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#E6A63A]">
                      {S.courseCard.badge}
                    </span>
                    {hasFullAccess ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-xs">
                        <Crown className="h-3 w-3 fill-current" /> {S.courseCard.proActiveBadge}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-white/15 text-[#F6F0E3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {S.courseCard.freePreviewBadge}
                      </span>
                    )}
                  </div>

                  <div className="relative flex items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h1
                        className="text-xl font-bold leading-snug"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {course?.title || S.courseCard.title}
                      </h1>
                      <p className="text-xs text-[#F6F0E3]/80 leading-relaxed">
                        {S.courseCard.subtitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#A9C4AA]">
                          {packs.length} Micro-Packs
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#F6F0E3]/85">
                          {completedCount}/{totalParts} Lessons
                        </span>
                      </div>
                    </div>

                    {/* Circular SVG Progress Ring */}
                    <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
                      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                        <circle
                          cx="30"
                          cy="30"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="5"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r={ringRadius}
                          fill="none"
                          stroke="#E6A63A"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={ringCirc}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <span className="absolute text-xs font-extrabold text-[#F6F0E3]">
                        {progressPct}%
                      </span>
                    </div>
                  </div>

                  <Link
                    href={
                      hasFullAccess && resumePart
                        ? `/course/${resumePart.id}`
                        : `/try/${microgkConfig.defaultModuleSlug}`
                    }
                    onClick={() => triggerHaptic(10)}
                    className="relative w-full min-h-[48px] rounded-2xl bg-[#F6F0E3] hover:bg-white text-[#14382C] text-base font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
                  >
                    {hasFullAccess ? S.courseCard.continueCta : S.courseCard.startSampleCta}
                    <ArrowRight className="h-4 w-4 text-[#A54B22]" />
                  </Link>
                </section>

                {/* DUE FOR REVISION TODAY QUICK ALERT (when items are due) */}
                {dueToday.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setTab("revision");
                    }}
                    className="w-full text-left rounded-2xl bg-[#A54B22] text-[#F6F0E3] px-4 py-3 flex items-center justify-between gap-3 shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CalendarClock className="h-5 w-5 text-[#E6A63A] shrink-0" />
                      <p className="text-xs font-bold leading-snug">
                        {dueToday.length} question{dueToday.length === 1 ? "" : "s"} due for
                        revision today
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#E6A63A] shrink-0 inline-flex items-center gap-0.5">
                      Revise <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                )}

                {/* 3-COLUMN LIVE PORTAL KPI STRIP */}
                <section aria-label="Study summary" className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCourseSubTab("chapters");
                      setTab("course");
                    }}
                    className="rounded-2xl bg-white border border-[#14382C]/10 p-3 text-left space-y-1.5 shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <p className="text-[11px] font-semibold text-[#14382C]/65 truncate">
                      {S.kpis.progress}
                    </p>
                    <p
                      className="text-xl font-bold text-[#14382C] leading-none"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {progressPct}%
                    </p>
                    <div className="h-1.5 rounded-full bg-[#ECE4D0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#A54B22]"
                        style={{ width: `${Math.max(8, progressPct)}%` }}
                      />
                    </div>
                    <p className="text-[10px] font-semibold text-[#14382C]/60 truncate">
                      {completedCount}/{totalParts} done
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/packs")}
                    className="rounded-2xl bg-white border border-[#14382C]/10 p-3 text-left space-y-1.5 shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <p className="text-[11px] font-semibold text-[#14382C]/65 truncate">
                      {S.kpis.packs}
                    </p>
                    <p
                      className="text-xl font-bold text-[#14382C] leading-none"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {packs.length}
                    </p>
                    <div className="h-1.5 rounded-full bg-[#ECE4D0] overflow-hidden">
                      <div className="h-full rounded-full bg-[#14382C] w-2/3" />
                    </div>
                    <p className="text-[10px] font-semibold text-[#14382C]/60 truncate">
                      9:16 E-Books
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => (hasFullAccess ? setTab("profile") : setCheckoutOpen(true))}
                    className={`rounded-2xl p-3 text-left space-y-1.5 shadow-xs active:scale-[0.98] transition-transform cursor-pointer border ${
                      hasFullAccess
                        ? "bg-[#14382C] border-[#E6A63A]/50 text-[#F6F0E3]"
                        : "bg-white border-[#A54B22]/25 text-[#14382C]"
                    }`}
                  >
                    <p
                      className={`text-[11px] font-semibold truncate ${
                        hasFullAccess ? "text-[#E6A63A]" : "text-[#14382C]/65"
                      }`}
                    >
                      {S.kpis.plan}
                    </p>
                    <p
                      className="text-xl font-bold leading-none truncate"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {hasFullAccess ? S.kpis.proLabel : S.kpis.guestLabel}
                    </p>
                    <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          hasFullAccess ? "bg-[#E6A63A] w-full" : "bg-[#A54B22] w-1/3"
                        }`}
                      />
                    </div>
                    <p
                      className={`text-[10px] font-semibold truncate ${
                        hasFullAccess ? "text-[#A9C4AA]" : "text-[#A54B22]"
                      }`}
                    >
                      {hasFullAccess ? formattedExpiry || "Active" : S.kpis.freePreview}
                    </p>
                  </button>
                </section>

                {/* FEATURED 9:16 MICRO-TOPIC PACKS LAUNCHER + HORIZONTAL CAROUSEL */}
                <section className="space-y-3">
                  <Link
                    href="/packs"
                    className="block rounded-3xl bg-gradient-to-r from-[#14382C] via-[#1B4A3A] to-[#A54B22] p-4 text-[#F6F0E3] shadow-sm active:scale-[0.99] transition-transform"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
                          <Sparkles className="h-3 w-3" /> {S.microPacks.badge}
                        </span>
                        <h2
                          className="text-lg font-bold leading-snug"
                          style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                        >
                          {S.microPacks.title}
                        </h2>
                        <p className="text-xs text-[#F6F0E3]/85 leading-relaxed">
                          {S.microPacks.subtitle}
                        </p>
                      </div>
                      <span className="h-10 w-10 rounded-2xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center shrink-0 mt-1">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>

                  {packs.length > 0 && (
                    <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4 snap-x snap-mandatory">
                      {packs.map((pack, idx) => {
                        const isFreePack = idx < 2;
                        const locked = Boolean(pack.locked) || (!hasFullAccess && !isFreePack);
                        const slidesTotal = pack.slidesCount ?? pack.slides.length;
                        const cardsTotal = pack.flashcardsCount ?? pack.flashcards.length;
                        const quizTotal = pack.quizCount ?? pack.quiz.length;
                        const lp = packProgressBySlug[pack.slug];
                        const pct =
                          lp && lp.totalQuiz > 0
                            ? Math.round((lp.quizScore / lp.totalQuiz) * 100)
                            : 0;
                        return (
                          <button
                            key={pack.slug}
                            type="button"
                            onClick={() =>
                              locked ? setCheckoutOpen(true) : router.push(`/packs/${pack.slug}`)
                            }
                            className={`snap-start shrink-0 w-[235px] text-left rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 shadow-xs active:scale-[0.98] transition-transform cursor-pointer ${
                              locked
                                ? "bg-[#ECE4D0] border-[#14382C]/12"
                                : "bg-white border-[#14382C]/12"
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A54B22] truncate">
                                  {pack.subject || "Current Affairs"}
                                </span>
                                {locked ? (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#14382C] text-[#E6A63A] px-2 py-0.5 text-[9px] font-black shrink-0">
                                    <Lock className="h-2.5 w-2.5" /> {S.microPacks.proTag}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-full bg-[#A9C4AA]/40 text-[#14382C] px-2 py-0.5 text-[9px] font-bold shrink-0">
                                    {hasFullAccess ? "Unlocked" : S.microPacks.freePreviewTag}
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-sm font-bold text-[#14382C] leading-snug line-clamp-2"
                                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                              >
                                {pack.title}
                              </p>
                              <p className="text-[11px] text-[#14382C]/65">
                                {slidesTotal} slides · {cardsTotal} cards · {quizTotal} Qs
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-[#14382C]/8">
                              <span className="text-xs font-bold text-[#A54B22] inline-flex items-center gap-1">
                                {locked ? "Unlock PRO" : pct > 0 ? `Score ${pct}% · Resume` : "Open Pack"}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </span>
                              <span className="text-[10px] font-semibold text-[#14382C]/55">
                                ~{pack.estimatedMinutes}m
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 4. 4x2 STUDY HUBS & TOOLS GRID (8 full balanced tiles) */}
                <section aria-label="Study tools" className="grid grid-cols-4 gap-2">
                  {gridItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.action}
                        className={`relative min-h-[84px] rounded-2xl border px-1.5 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer active:scale-[0.96] transition-transform ${
                          item.locked
                            ? "bg-[#ECE4D0]/90 border-[#14382C]/10"
                            : "bg-white border-[#14382C]/12 shadow-xs"
                        }`}
                      >
                        {item.locked && (
                          <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#14382C] text-[#E6A63A] px-1.5 py-0.5 text-[8px] font-black leading-none">
                            PRO
                          </span>
                        )}
                        <span
                          className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-[11px] font-semibold text-[#14382C] leading-tight line-clamp-2">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </section>

                {/* FREE vs PRO MEMBERSHIP CARD (Unmistakable Guest vs Paid Difference) */}
                {hasFullAccess ? (
                  <section className="rounded-3xl bg-[#14382C] border-2 border-[#E6A63A]/60 p-4 text-[#F6F0E3] space-y-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6A63A] text-[#14382C] px-3 py-1 text-[11px] font-black uppercase tracking-wider">
                        <Crown className="h-3.5 w-3.5 fill-current" /> {S.proActiveBanner.badge}
                      </span>
                      {formattedExpiry && (
                        <span className="text-[11px] font-semibold text-[#A9C4AA]">
                          Valid till {formattedExpiry}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#F6F0E3]/85 leading-relaxed">
                      {S.proActiveBanner.subtitle}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTab("revision")}
                        className="flex-1 min-h-[44px] rounded-xl bg-[#F6F0E3] text-[#14382C] text-xs font-bold cursor-pointer"
                      >
                        3 &amp; 7-Day Revision
                      </button>
                      <Link
                        href="/account"
                        className="flex-1 min-h-[44px] rounded-xl border border-[#F6F0E3]/30 text-[#F6F0E3] text-xs font-bold flex items-center justify-center"
                      >
                        {S.proActiveBanner.invoiceCta}
                      </Link>
                    </div>
                  </section>
                ) : (
                  <section className="rounded-3xl bg-[#ECE4D0] border border-[#A54B22]/30 p-4 space-y-3.5 shadow-xs">
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#A54B22]">
                        {S.offerBanner.kicker}
                      </p>
                      <h2
                        className="text-lg font-bold text-[#14382C] leading-snug"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        Unlock Full PRO Access — ₹{livePriceInr}/year
                      </h2>
                      <p className="text-xs text-[#14382C]/75 leading-snug">
                        {S.offerBanner.subtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-2xl bg-[#F6F0E3] border border-[#14382C]/10 p-3 space-y-1.5">
                        <p className="text-[11px] font-bold text-[#14382C]/70 uppercase tracking-wider">
                          {S.offerBanner.freeTitle}
                        </p>
                        {S.offerBanner.freeItems.map((item) => (
                          <p
                            key={item}
                            className="text-[11px] text-[#14382C]/80 flex items-start gap-1.5 leading-snug"
                          >
                            <Check className="h-3.5 w-3.5 text-[#14382C]/50 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </p>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-[#14382C] border border-[#E6A63A]/50 p-3 space-y-1.5 text-[#F6F0E3]">
                        <p className="text-[11px] font-extrabold text-[#E6A63A] uppercase tracking-wider flex items-center gap-1">
                          <Crown className="h-3 w-3 fill-current" /> PRO ₹{livePriceInr}/yr
                        </p>
                        {S.offerBanner.proItems.map((item) => (
                          <p
                            key={item}
                            className="text-[11px] text-[#F6F0E3]/90 flex items-start gap-1.5 leading-snug"
                          >
                            <Check className="h-3.5 w-3.5 text-[#E6A63A] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#A54B22] to-[#CC703E] text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
                    >
                      <Crown className="h-4 w-4 text-[#E6A63A] fill-current" />
                      Unlock PRO — ₹{livePriceInr}/year
                    </button>
                  </section>
                )}

                {/* PERSONAL EXAM COUNTDOWN & DAILY PACE (Synced with web portal) */}
                <ExamCountdownWidget
                  userId={userKey}
                  completedCount={completedCount}
                  totalParts={totalParts}
                />

                {/* 5. TODAY'S CURRENT AFFAIRS HORIZONTAL CARDS */}
                <section className="space-y-3">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h2
                        className="text-lg font-bold text-[#14382C]"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {S.sections.todaysTitle}
                      </h2>
                      <p className="text-xs text-[#14382C]/70">{S.sections.todaysSubtitle}</p>
                    </div>
                    <Link
                      href="/topics"
                      className="text-xs font-bold text-[#A54B22] min-h-[36px] inline-flex items-center gap-0.5 shrink-0"
                    >
                      {S.sections.seeAll} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {todaysCards.length === 0 ? (
                    <div className="rounded-2xl bg-[#ECE4D0] p-4 text-sm text-[#14382C]/75">
                      {S.sections.todaysEmpty}
                    </div>
                  ) : (
                    <div className="flex gap-3 overflow-x-auto pb-1 -mx-4 px-4 snap-x snap-mandatory">
                      {todaysCards.map((card) => {
                        const isLocked = !card.free && !hasFullAccess;
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() =>
                              isLocked ? setCheckoutOpen(true) : router.push(card.href)
                            }
                            className={`snap-start shrink-0 w-[230px] text-left rounded-2xl p-4 border flex flex-col justify-between gap-3 cursor-pointer ${
                              isLocked
                                ? "bg-[#ECE4D0] border-[#14382C]/10"
                                : "bg-white border-[#14382C]/12 shadow-xs"
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22] truncate">
                                  {card.badge}
                                </span>
                                {isLocked && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#14382C] text-[#E6A63A] px-2 py-0.5 text-[9px] font-black shrink-0">
                                    <Lock className="h-2.5 w-2.5" /> {S.sections.lockedBadge}
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-base font-bold text-[#14382C] leading-snug line-clamp-2"
                                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                              >
                                {card.title}
                              </p>
                              <p className="text-xs text-[#14382C]/70 line-clamp-2">{card.sub}</p>
                            </div>
                            <span className="text-xs font-bold text-[#14382C] inline-flex items-center gap-1">
                              {isLocked ? (
                                <span className="text-[#A54B22]">Unlock PRO</span>
                              ) : (
                                <>
                                  Open <ArrowRight className="h-3.5 w-3.5 text-[#A54B22]" />
                                </>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 6. FREE SAMPLE CARDS (No login to start) */}
                <section className="space-y-3">
                  <div>
                    <h2
                      className="text-lg font-bold text-[#14382C]"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {S.sections.freeSampleTitle}
                    </h2>
                    <p className="text-xs text-[#14382C]/70">{S.sections.freeSampleSubtitle}</p>
                  </div>

                  {freeSampleModules.length === 0 ? (
                    <Link
                      href={`/try/${microgkConfig.defaultModuleSlug}`}
                      className="block rounded-2xl bg-[#ECE4D0] border border-[#14382C]/12 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-base font-bold text-[#14382C]">
                            Kerala Current Affairs Free Sample
                          </p>
                          <p className="text-xs text-[#14382C]/70">No login required</p>
                        </div>
                        <span className="min-h-[44px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-bold inline-flex items-center gap-1 shrink-0">
                          {S.sections.freeSampleCta} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <div className="space-y-2.5">
                      {freeSampleModules.map((mod) => (
                        <Link
                          key={mod.id}
                          href={`/try/${mod.slug}`}
                          className="block rounded-2xl bg-[#ECE4D0] border border-[#14382C]/12 p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0 space-y-0.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A54B22]">
                                Free Sample · No Login
                              </span>
                              <p
                                className="text-base font-bold text-[#14382C] leading-snug"
                                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                              >
                                {mod.title}
                              </p>
                              <p className="text-xs text-[#14382C]/70">{mod.subtitle}</p>
                            </div>
                            <span className="min-h-[44px] px-3.5 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-bold inline-flex items-center gap-1 shrink-0">
                              {S.sections.freeSampleCta} <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ═══════════════ TAB 2: COURSE & MICRO-PACKS ═══════════════ */}
            {tab === "course" && (
              <section className="space-y-4">
                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.courseScreen.title}
                  </h1>
                  <p className="text-xs text-[#14382C]/75 mt-1">{S.courseScreen.subtitle}</p>
                </div>

                {/* Segmented Switcher: Course Chapters | 9:16 Micro-Packs */}
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#ECE4D0] p-1 border border-[#14382C]/10">
                  <button
                    type="button"
                    onClick={() => setCourseSubTab("chapters")}
                    className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      courseSubTab === "chapters"
                        ? "bg-[#14382C] text-[#F6F0E3] shadow-xs"
                        : "text-[#14382C]/75"
                    }`}
                  >
                    {S.courseScreen.tabChapters} ({totalParts})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseSubTab("packs")}
                    className={`min-h-[44px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      courseSubTab === "packs"
                        ? "bg-[#14382C] text-[#F6F0E3] shadow-xs"
                        : "text-[#14382C]/75"
                    }`}
                  >
                    {S.courseScreen.tabPacks} ({packs.length})
                  </button>
                </div>

                {courseSubTab === "chapters" ? (
                  <>
                    {/* Search & Filter Pills (Web Portal Parity) */}
                    <div className="space-y-2.5">
                      <div className="relative">
                        <Search className="h-4 w-4 text-[#14382C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={lessonSearch}
                          onChange={(e) => setLessonSearch(e.target.value)}
                          placeholder={S.courseScreen.searchPlaceholder}
                          className="w-full min-h-[44px] rounded-2xl bg-white border border-[#14382C]/15 pl-10 pr-4 text-sm text-[#14382C] placeholder:text-[#14382C]/45 focus:outline-none focus:border-[#14382C]"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {(
                          [
                            { id: "all", label: S.courseScreen.filterAll },
                            { id: "active", label: S.courseScreen.filterUpNext },
                            {
                              id: "saved",
                              label: `${S.courseScreen.filterSaved} (${savedLessonIds.length})`,
                            },
                            { id: "done", label: S.courseScreen.filterDone },
                          ] as Array<{ id: LessonFilter; label: string }>
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setLessonFilter(f.id)}
                            className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                              lessonFilter === f.id
                                ? "bg-[#14382C] text-[#F6F0E3]"
                                : "bg-[#ECE4D0] text-[#14382C]/75"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredChapters.length === 0 ? (
                      <div className="rounded-2xl bg-[#ECE4D0] p-6 text-center space-y-3">
                        <p className="text-sm font-semibold text-[#14382C]/80">
                          {S.courseScreen.empty}
                        </p>
                        {(lessonFilter !== "all" || lessonSearch.trim()) && (
                          <button
                            type="button"
                            onClick={() => {
                              setLessonFilter("all");
                              setLessonSearch("");
                            }}
                            className="min-h-[40px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-bold cursor-pointer"
                          >
                            {S.courseScreen.resetFilters}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredChapters.map((chapter) => (
                          <div
                            key={chapter.id}
                            className="rounded-2xl bg-white border border-[#14382C]/10 overflow-hidden shadow-xs"
                          >
                            <div className="bg-[#ECE4D0] px-4 py-3 border-b border-[#14382C]/10">
                              <h2 className="text-sm font-bold text-[#14382C]">{chapter.title}</h2>
                            </div>
                            <div className="divide-y divide-[#14382C]/10">
                              {chapter.parts.map((part) => {
                                const unlocked = hasFullAccess || part.isFreePreview;
                                const prog = progressMap[part.id];
                                const done = Boolean(prog?.completed);
                                const pct = done ? 100 : prog?.watchedPercent || 0;
                                const saved = savedLessonIds.includes(part.id);

                                return (
                                  <div
                                    key={part.id}
                                    className="p-3.5 flex items-center justify-between gap-2.5"
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        unlocked
                                          ? router.push(`/course/${part.id}`)
                                          : setCheckoutOpen(true)
                                      }
                                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                                    >
                                      <span
                                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                                          done
                                            ? "bg-[#A9C4AA]/40 text-[#14382C]"
                                            : unlocked
                                            ? "bg-[#14382C]/10 text-[#14382C]"
                                            : "bg-[#ECE4D0] text-[#14382C]/60"
                                        }`}
                                      >
                                        {done ? (
                                          <CheckCircle2 className="h-5 w-5" />
                                        ) : unlocked ? (
                                          <PlayCircle className="h-5 w-5" />
                                        ) : (
                                          <Lock className="h-4 w-4" />
                                        )}
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold text-[#14382C] leading-snug">
                                          {part.title}
                                        </p>
                                        <p className="text-xs text-[#14382C]/65 mt-0.5">
                                          {Math.max(1, Math.round(part.durationSeconds / 60))} min ·{" "}
                                          {part.ebookPagesCount} slides
                                          {unlocked && pct > 0 ? ` · ${pct}%` : ""}
                                        </p>
                                      </div>
                                    </button>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => toggleSavedLesson(part.id)}
                                        aria-label={saved ? "Remove bookmark" : "Save lesson"}
                                        className={`h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                                          saved
                                            ? "bg-[#E6A63A]/20 border-[#E6A63A] text-[#A54B22]"
                                            : "bg-[#F6F0E3] border-[#14382C]/10 text-[#14382C]/50"
                                        }`}
                                      >
                                        <Bookmark
                                          className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
                                        />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          unlocked
                                            ? router.push(`/course/${part.id}`)
                                            : setCheckoutOpen(true)
                                        }
                                        className={`min-h-[36px] px-3 rounded-full text-[11px] font-bold cursor-pointer ${
                                          unlocked
                                            ? "bg-[#A9C4AA]/40 text-[#14382C]"
                                            : "bg-[#14382C] text-[#E6A63A]"
                                        }`}
                                      >
                                        {unlocked ? S.courseScreen.openPart : S.courseScreen.partLocked}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  /* 9:16 MICRO-PACKS LIST INSIDE COURSE TAB */
                  <div className="space-y-3">
                    {packSubjects.length > 1 && (
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {packSubjects.map((subj) => (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => setPackSubject(subj)}
                            className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                              packSubject === subj
                                ? "bg-[#14382C] text-[#F6F0E3]"
                                : "bg-[#ECE4D0] text-[#14382C]/75"
                            }`}
                          >
                            {subj}
                          </button>
                        ))}
                      </div>
                    )}

                    {visiblePacks.length === 0 ? (
                      <div className="rounded-2xl bg-[#ECE4D0] p-6 text-center text-sm text-[#14382C]/75">
                        {S.microPacks.empty}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {visiblePacks.map((pack, idx) => {
                          const isFreePack = idx < 2;
                          const locked = Boolean(pack.locked) || (!hasFullAccess && !isFreePack);
                          const slidesTotal = pack.slidesCount ?? pack.slides.length;
                          const cardsTotal = pack.flashcardsCount ?? pack.flashcards.length;
                          const quizTotal = pack.quizCount ?? pack.quiz.length;
                          return (
                            <button
                              key={pack.slug}
                              type="button"
                              onClick={() =>
                                locked ? setCheckoutOpen(true) : router.push(`/packs/${pack.slug}`)
                              }
                              className={`w-full text-left rounded-2xl p-4 border flex items-center justify-between gap-3 cursor-pointer ${
                                locked
                                  ? "bg-[#ECE4D0] border-[#14382C]/12"
                                  : "bg-white border-[#14382C]/12 shadow-xs"
                              }`}
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#A54B22]">
                                    {pack.subject || "Current Affairs"}
                                  </span>
                                  {locked ? (
                                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#14382C] text-[#E6A63A] px-2 py-0.5 text-[9px] font-black">
                                      <Lock className="h-2.5 w-2.5" /> PRO
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-[#A9C4AA]/40 text-[#14382C] px-2 py-0.5 text-[9px] font-bold">
                                      {hasFullAccess ? "Unlocked" : "Free Preview"}
                                    </span>
                                  )}
                                </div>
                                <p
                                  className="text-base font-bold text-[#14382C] leading-snug"
                                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                                >
                                  {pack.title}
                                </p>
                                <p className="text-xs text-[#14382C]/65">
                                  {slidesTotal} slides · {cardsTotal} flashcards · {quizTotal} Qs
                                </p>
                              </div>
                              <ArrowRight className="h-5 w-5 text-[#A54B22] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ═══════════════ TAB 3: PRACTICE (FULL PORTAL PARITY) ═══════════════ */}
            {tab === "practice" && (
              <section className="space-y-3.5">
                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.practiceScreen.title}
                  </h1>
                  <p className="text-xs text-[#14382C]/75 mt-1">{S.practiceScreen.subtitle}</p>
                </div>

                {/* 9:16 Micro-Topic Packs */}
                <Link
                  href="/packs"
                  className="rounded-2xl bg-gradient-to-r from-[#14382C] to-[#1B4A3A] text-[#F6F0E3] p-4 flex items-center justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="h-12 w-12 rounded-2xl bg-[#E6A63A] text-[#14382C] flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-bold">{S.practiceScreen.microPacksTitle}</p>
                      <p className="text-xs text-[#F6F0E3]/80">{S.practiceScreen.microPacksDesc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#E6A63A] shrink-0" />
                </Link>

                {/* Daily 5-MCQ Quiz */}
                <Link
                  href="/daily"
                  className="rounded-2xl bg-white border border-[#14382C]/12 p-4 flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="h-12 w-12 rounded-2xl bg-[#E6A63A]/25 text-[#8A4E0B] flex items-center justify-center shrink-0">
                      <Flame className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-bold text-[#14382C]">
                        {S.practiceScreen.dailyQuizTitle}
                      </p>
                      <p className="text-xs text-[#14382C]/70">{S.practiceScreen.dailyQuizDesc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#A54B22] shrink-0" />
                </Link>

                {/* Topic Quizzes */}
                <Link
                  href={`/try/${microgkConfig.defaultModuleSlug}`}
                  className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/12 p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="h-12 w-12 rounded-2xl bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
                      <HelpCircle className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-bold text-[#14382C]">
                        {S.practiceScreen.quizzesTitle}
                      </p>
                      <p className="text-xs text-[#14382C]/70">{S.practiceScreen.quizzesDesc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#A54B22] shrink-0" />
                </Link>

                {/* 3 & 7-Day Revision */}
                <button
                  type="button"
                  onClick={() => setTab("revision")}
                  className="w-full text-left rounded-2xl bg-white border border-[#14382C]/12 p-4 flex items-center justify-between gap-3 shadow-xs cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="h-12 w-12 rounded-2xl bg-[#A9C4AA]/40 text-[#14382C] flex items-center justify-center shrink-0">
                      <CalendarClock className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-base font-bold text-[#14382C]">
                          {S.practiceScreen.revisionTitle}
                        </p>
                        {dueToday.length > 0 && (
                          <span className="rounded-full bg-[#A54B22] text-[#F6F0E3] px-2 py-0.5 text-[10px] font-bold">
                            {dueToday.length} due
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#14382C]/70">{S.practiceScreen.revisionDesc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#A54B22] shrink-0" />
                </button>

                {/* PRO PRACTICE MODES */}
                {[
                  {
                    href: "/mock-tests",
                    title: S.practiceScreen.mocksTitle,
                    desc:
                      mockTestsCount !== null
                        ? `${mockTestsCount} live tests · ${S.practiceScreen.mocksDesc}`
                        : S.practiceScreen.mocksDesc,
                    icon: ClipboardCheck,
                  },
                  {
                    href: "/flashcards",
                    title: S.practiceScreen.flashcardsTitle,
                    desc: S.practiceScreen.flashcardsDesc,
                    icon: Layers,
                  },
                  {
                    href: "/word-rain",
                    title: S.practiceScreen.wordRainTitle,
                    desc: S.practiceScreen.wordRainDesc,
                    icon: Gamepad2,
                  },
                  {
                    href: "/weak-topics",
                    title: S.practiceScreen.weakTopicsTitle,
                    desc: S.practiceScreen.weakTopicsDesc,
                    icon: AlertTriangle,
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.href}
                      type="button"
                      onClick={() =>
                        hasFullAccess ? router.push(tool.href) : setCheckoutOpen(true)
                      }
                      className={`w-full text-left rounded-2xl p-4 border flex items-center justify-between gap-3 cursor-pointer ${
                        hasFullAccess
                          ? "bg-white border-[#14382C]/12 shadow-xs"
                          : "bg-[#ECE4D0]/85 border-[#14382C]/12"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="h-12 w-12 rounded-2xl bg-[#14382C]/10 text-[#14382C] flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-base font-bold text-[#14382C]">{tool.title}</p>
                          <p className="text-xs text-[#14382C]/70">{tool.desc}</p>
                        </div>
                      </div>
                      {hasFullAccess ? (
                        <ArrowRight className="h-5 w-5 text-[#A54B22] shrink-0" />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#14382C] text-[#E6A63A] px-2.5 py-1 text-[10px] font-black shrink-0">
                          <Lock className="h-3 w-3" /> PRO
                        </span>
                      )}
                    </button>
                  );
                })}
              </section>
            )}

            {/* ═══════════════ SUB-SCREEN: 3 & 7-DAY REVISION ═══════════════ */}
            {tab === "revision" && (
              <section className="space-y-4">
                <button
                  type="button"
                  onClick={() => setTab("home")}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#14382C] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" /> {S.revisionScreen.back}
                </button>

                <div>
                  <h1
                    className="text-2xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {S.revisionScreen.title}
                  </h1>
                  <p className="text-xs text-[#14382C]/75 mt-1">{S.revisionScreen.subtitle}</p>
                </div>

                {revisionRecords.length === 0 ? (
                  <div className="rounded-3xl bg-[#ECE4D0] p-6 text-center space-y-3">
                    <p className="text-base font-bold text-[#14382C]">
                      {S.revisionScreen.emptyTitle}
                    </p>
                    <p className="text-sm text-[#14382C]/75">{S.revisionScreen.emptyBody}</p>
                    <Link
                      href={`/try/${microgkConfig.defaultModuleSlug}`}
                      className="min-h-[48px] px-5 rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold inline-flex items-center justify-center gap-2"
                    >
                      {S.revisionScreen.startSample} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dueToday.length > 0 && (
                      <div className="rounded-2xl bg-[#A54B22] text-[#F6F0E3] p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-wider font-bold text-[#F6F0E3]/80">
                            {S.revisionScreen.dueToday}
                          </p>
                          <p className="text-lg font-bold">{dueToday.length} questions due</p>
                        </div>
                        <Link
                          href={`/try/${microgkConfig.defaultModuleSlug}`}
                          className="min-h-[44px] px-4 rounded-xl bg-[#F6F0E3] text-[#14382C] text-xs font-bold inline-flex items-center"
                        >
                          Revise now
                        </Link>
                      </div>
                    )}

                    {/* Wrong Answers */}
                    <div className="space-y-2">
                      <h2 className="text-sm font-bold text-[#A54B22] flex items-center gap-1.5">
                        <XCircle className="h-4 w-4" /> {S.revisionScreen.wrongAnswers} (
                        {wrongRecords.length})
                      </h2>
                      {wrongRecords.length === 0 ? (
                        <p className="text-xs text-[#14382C]/65">No wrong answers recorded.</p>
                      ) : (
                        wrongRecords.map((item) => (
                          <div
                            key={`w-${item.questionId}`}
                            className="rounded-2xl bg-white border border-[#A54B22]/25 p-3.5 space-y-1"
                          >
                            <p className="text-sm font-semibold text-[#14382C]">
                              {questionTitleById(item.questionId)}
                            </p>
                            <p className="text-xs text-[#A54B22]">
                              {S.revisionScreen.nextRevision}:{" "}
                              {new Date(item.nextRevisionAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}{" "}
                              (+3 days, then +7 days)
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Right Answers */}
                    <div className="space-y-2">
                      <h2 className="text-sm font-bold text-[#14382C] flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> {S.revisionScreen.rightAnswers} (
                        {rightRecords.length})
                      </h2>
                      {rightRecords.length === 0 ? (
                        <p className="text-xs text-[#14382C]/65">No right answers recorded yet.</p>
                      ) : (
                        rightRecords.map((item) => (
                          <div
                            key={`r-${item.questionId}`}
                            className="rounded-2xl bg-white border border-[#14382C]/12 p-3.5 space-y-1"
                          >
                            <p className="text-sm font-semibold text-[#14382C]">
                              {questionTitleById(item.questionId)}
                            </p>
                            <p className="text-xs text-[#14382C]/65">
                              {S.revisionScreen.nextRevision}:{" "}
                              {new Date(item.nextRevisionAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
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

                {/* Distinct Membership Card */}
                <div
                  className={`rounded-3xl p-5 space-y-2 shadow-sm ${
                    hasFullAccess
                      ? "bg-gradient-to-br from-[#14382C] to-[#1B4A3A] border-2 border-[#E6A63A]/60 text-[#F6F0E3]"
                      : "bg-white border border-[#14382C]/12 text-[#14382C]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {user && (
                        <button
                          type="button"
                          onClick={openProfileModal}
                          aria-label="Change avatar"
                          className="rounded-full ring-2 ring-[#E6A63A] shrink-0 cursor-pointer"
                        >
                          <AvatarArtwork
                            avatarId={user.avatarId || "male-1"}
                            className="h-12 w-12"
                          />
                        </button>
                      )}
                      <div className="min-w-0">
                        <p className="text-lg font-bold truncate">
                          {user?.name || S.header.guestName}
                        </p>
                        {user && (
                          <button
                            type="button"
                            onClick={openProfileModal}
                            className={`text-[11px] font-bold underline underline-offset-2 cursor-pointer ${
                              hasFullAccess ? "text-[#E6A63A]" : "text-[#A54B22]"
                            }`}
                          >
                            Edit Username &amp; Avatar
                          </button>
                        )}
                      </div>
                    </div>
                    {hasFullAccess ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-2.5 py-0.5 text-[10px] font-black uppercase">
                        <Crown className="h-3 w-3 fill-current" /> PRO PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-[#ECE4D0] text-[#A54B22] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        GUEST
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs ${
                      hasFullAccess ? "text-[#A9C4AA]" : "text-[#14382C]/70"
                    }`}
                  >
                    {hasFullAccess ? S.profileScreen.paidStatus : S.profileScreen.guestStatus}
                  </p>
                  {formattedExpiry && (
                    <p className="text-xs text-[#E6A63A] font-semibold">
                      Valid till {formattedExpiry}
                    </p>
                  )}
                  {user?.email && (
                    <p
                      className={`text-xs ${
                        hasFullAccess ? "text-[#F6F0E3]/70" : "text-[#14382C]/60"
                      }`}
                    >
                      {user.email}
                    </p>
                  )}
                </div>

                {/* Quick 3-Stat Row */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-[#ECE4D0] p-3 text-center">
                    <p className="text-lg font-bold text-[#14382C]">{completedCount}</p>
                    <p className="text-[11px] font-semibold text-[#14382C]/70">
                      {S.profileScreen.statLessons}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#ECE4D0] p-3 text-center">
                    <p className="text-lg font-bold text-[#14382C]">{savedLessonIds.length}</p>
                    <p className="text-[11px] font-semibold text-[#14382C]/70">
                      {S.profileScreen.statSaved}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#ECE4D0] p-3 text-center">
                    <p className="text-lg font-bold text-[#A54B22]">{dueToday.length}</p>
                    <p className="text-[11px] font-semibold text-[#14382C]/70">
                      {S.profileScreen.statDue}
                    </p>
                  </div>
                </div>

                {/* Inline Username & 4 Male / 4 Female Avatar Selector */}
                <ProfileAvatarCard />

                {!hasFullAccess && (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#14382C] to-[#1B4A3A] text-[#F6F0E3] text-base font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Crown className="h-4 w-4 text-[#E6A63A] fill-current" />
                    Unlock Full Access for ₹{livePriceInr}/year
                  </button>
                )}

                <div className="rounded-2xl bg-white border border-[#14382C]/10 divide-y divide-[#14382C]/10 overflow-hidden shadow-xs">
                  <Link
                    href="/account"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="flex items-center gap-3">
                      <ShoppingBag className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.myPurchases}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                  </Link>
                  <Link
                    href="/account"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="flex items-center gap-3">
                      <Smartphone className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.devices}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setTab("revision")}
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C] cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <TrendingUp className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.progress}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                  </button>
                  <Link
                    href="/contact"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="flex items-center gap-3">
                      <HelpCircle className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.help}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                  </Link>
                  <Link
                    href="/about"
                    className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                  >
                    <span className="flex items-center gap-3">
                      <Info className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.about}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                  </Link>
                  {user ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        router.refresh();
                      }}
                      className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#A54B22] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <LogOut className="h-4 w-4" /> {S.sideMenu.logout}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      className="w-full min-h-[52px] px-4 flex items-center justify-between text-sm font-semibold text-[#14382C]"
                    >
                      <span className="flex items-center gap-3">
                        <LogIn className="h-4 w-4 text-[#A54B22]" /> {S.sideMenu.login}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#14382C]/45" />
                    </Link>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* STICKY UNLOCK BAR (above bottom nav, unpaid users only) */}
      {!hasFullAccess && !loading && (
        <div className="fixed bottom-16 inset-x-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-md border-t border-[#14382C]/10 px-4 py-2">
          <div className="max-w-[480px] mx-auto">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full min-h-[48px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[#E6A63A]" />
              Unlock Full Access for ₹{livePriceInr}/year
            </button>
          </div>
        </div>
      )}

      {/* 4-TAB BOTTOM NAVIGATION (Frosted Glass + Haptic) */}
      <nav
        aria-label="Primary mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#F6F0E3]/95 backdrop-blur-lg border-t border-[#14382C]/12 shadow-[0_-6px_24px_rgba(20,56,44,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-[480px] mx-auto grid grid-cols-4 h-16 px-2">
          {(
            [
              { id: "home", label: S.bottomNav.home, icon: Home },
              { id: "course", label: S.bottomNav.course, icon: BookOpen },
              { id: "practice", label: S.bottomNav.practice, icon: ClipboardCheck },
              { id: "profile", label: S.bottomNav.profile, icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id || (tab === "revision" && item.id === "practice");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setTab(item.id);
                }}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl cursor-pointer active:scale-95 transition-all ${
                  active ? "text-[#14382C] font-bold" : "text-[#14382C]/55 font-medium"
                }`}
              >
                <span
                  className={`h-7 w-12 rounded-full flex items-center justify-center transition-colors ${
                    active ? "bg-[#14382C] text-[#F6F0E3] shadow-xs" : ""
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

      {/* SIDE MENU DRAWER */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#14382C]/45 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            aria-label="Side menu"
            className="relative z-10 w-[280px] max-w-[82vw] bg-[#F6F0E3] h-full flex flex-col justify-between p-5 shadow-2xl"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xl font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {microgkConfig.brandPrefix}
                    <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
                  </span>
                  {hasFullAccess && (
                    <span className="rounded-full bg-[#14382C] text-[#E6A63A] px-2 py-0.5 text-[9px] font-black">
                      PRO
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="h-12 w-12 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-1">
                <Link
                  href="/course"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0]"
                >
                  <Compass className="h-5 w-5 text-[#A54B22]" /> All Courses
                </Link>
                <Link
                  href="/packs"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0]"
                >
                  <Sparkles className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.microPacks}
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0]"
                >
                  <ShoppingBag className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.myPurchases}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setTab("revision");
                  }}
                  className="w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0] cursor-pointer"
                >
                  <TrendingUp className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.progress}
                </button>
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0]"
                >
                  <HelpCircle className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.help}
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[48px] px-3 rounded-xl flex items-center gap-3 text-base font-semibold text-[#14382C] hover:bg-[#ECE4D0]"
                >
                  <Info className="h-5 w-5 text-[#A54B22]" /> {S.sideMenu.about}
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-[#14382C]/12">
              {user ? (
                <button
                  type="button"
                  onClick={async () => {
                    setMenuOpen(false);
                    await logout();
                    router.refresh();
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-[#ECE4D0] text-[#A54B22] font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" /> {S.sideMenu.logout}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full min-h-[48px] rounded-xl bg-[#14382C] text-[#F6F0E3] font-bold flex items-center justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" /> {S.sideMenu.login}
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* NOTIFICATIONS SHEET */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#14382C]/45 p-3">
          <div className="w-full max-w-[440px] rounded-3xl bg-[#F6F0E3] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2
                className="text-lg font-bold text-[#14382C]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {S.header.notificationsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Close notifications"
                className="h-11 w-11 rounded-xl flex items-center justify-center text-[#14382C] hover:bg-[#ECE4D0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {announcement ? (
              <div className="rounded-2xl bg-[#ECE4D0] p-4 space-y-1.5">
                <p className="text-base font-bold text-[#14382C]">{announcement.title}</p>
                <p className="text-sm text-[#14382C]/80">{announcement.message}</p>
                {announcement.ctaLabel && (
                  <Link
                    href={announcement.ctaHref || "/topics"}
                    onClick={() => setNotifOpen(false)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[#A54B22] pt-1"
                  >
                    {announcement.ctaLabel} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#14382C]/70 py-4 text-center">
                {S.header.notificationsEmpty}
              </p>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT BOTTOM SHEET (Server-verified Razorpay UPI) */}
      <MicroGkCheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        hasTop500Questions={hasTop500Questions}
        priceInr={livePriceInr}
        onUnlocked={() => {
          setCheckoutOpen(false);
          void loadData();
        }}
      />
    </div>
  );
}
