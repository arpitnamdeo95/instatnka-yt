"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  FileText,
  Trophy,
  Search,
  Bell,
  PlayCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  Download,
  Save,
  Sparkles,
  Gamepad2,
  X,
  ExternalLink,
  Award,
  Share2,
  Copy,
  Check,
  Megaphone,
  Flame,
  Zap,
  Crown,
  Timer,
  Bookmark,
  ClipboardCheck,
  AlertTriangle,
  HelpCircle,
  CloudRain,
  Layers,
  Volume2,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { DailyCheckInWidget } from "@/components/dashboard/DailyCheckInWidget";
import { CramSheetWidget } from "@/components/dashboard/CramSheetWidget";
import { CourseIncludesCard } from "@/components/dashboard/CourseIncludesCard";
import { StudentSettingsPanel } from "@/components/dashboard/StudentSettingsPanel";
import {
  DashboardHeroBanner,
  type TrialStatus,
} from "@/components/dashboard/DashboardHeroBanner";
import { FocusSprintTimer } from "@/components/dashboard/FocusSprintTimer";
import { ExamCountdownWidget } from "@/components/dashboard/ExamCountdownWidget";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

type DashboardTab = "overview" | "courses" | "curriculum" | "notes" | "account";
type LessonFilter = "all" | "active" | "saved" | "done";

interface ProgressEntry {
  watchedSeconds: number;
  watchedPercent: number;
  completed: boolean;
  lastEbookPage: number;
  updatedAt?: string;
}

interface PurchaseInfo {
  id: string;
  amountInr: number;
  status: string;
  purchasedAt: string;
  expiresAt: string;
}

interface UserProfileInfo {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  referralCode?: string | null;
  referredCount?: number;
}

interface AnnouncementBanner {
  id: string;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

const THUMB_GRADIENTS = [
  "from-[#142620] to-[#0F5C4C]",
  "from-[#9A3412] to-[#C2410C]",
  "from-[#92400E] to-[#D97706]",
  "from-[#4C1D95] to-[#6D28D9]",
  "from-stone-800 to-stone-600",
  "from-teal-800 to-emerald-600",
];

function DashboardPageInner() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTabState] = useState<DashboardTab>("overview");
  const [microPacks, setMicroPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);

  const setActiveTab = (nextTab: DashboardTab) => {
    setActiveTabState(nextTab);
    const url = nextTab === "overview" ? "/dashboard" : `/dashboard?tab=${nextTab}`;
    router.replace(url, { scroll: false });
  };

  useEffect(() => {
    const tabParam = searchParams.get("tab") as DashboardTab | null;
    const valid: DashboardTab[] = ["overview", "courses", "curriculum", "notes", "account"];
    const nextTab = tabParam && valid.includes(tabParam) ? tabParam : "overview";
    const raf = requestAnimationFrame(() => setActiveTabState(nextTab));
    return () => cancelAnimationFrame(raf);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/micro-packs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.packs) && d.packs.length > 0) {
          setMicroPacks(d.packs);
        }
      })
      .catch(() => {});
  }, []);
  const [selectedHubCourseId, setSelectedHubCourseId] = useState<string>("");
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>("all");
  const [notesOnlySaved, setNotesOnlySaved] = useState(false);
  const [copilotPrompt, setCopilotPrompt] = useState<"next" | "sprint" | "hook">("next");

  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchase, setPurchase] = useState<PurchaseInfo | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressEntry>>({});
  const [notesMap, setNotesMap] = useState<Record<string, { noteText: string; updatedAt: string }>>(
    {}
  );
  const [profile, setProfile] = useState<UserProfileInfo | null>(null);
  const [announcement, setAnnouncement] = useState<AnnouncementBanner | null>(null);
  const [trial, setTrial] = useState<TrialStatus>({
    active: true,
    expired: false,
    daysLeft: 3,
    hoursLeft: 72,
    endsAt: null,
  });
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [refCopied, setRefCopied] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [lessonTagsMap, setLessonTagsMap] = useState<
    Record<string, { monthTag: string; topicTag: string; mcqCount: number; flashcardCount: number }>
  >({});
  const [allCourses, setAllCourses] = useState<
    Array<{
      id: string;
      slug: string;
      title: string;
      subtitle: string;
      priceInr: number;
      originalPriceInr: number;
      partsCount: number;
      owned: boolean;
    }>
  >([]);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    courseId?: string;
    title?: string;
    priceInr: number;
    originalPriceInr: number;
  } | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>([]);

  const watchLaterKey = `instantka_watch_later_${profile?.id || user?.id || "guest"}`;

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(watchLaterKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setWatchLaterIds(parsed);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [watchLaterKey]);

  const toggleWatchLater = (partId: string) => {
    setWatchLaterIds((prev) => {
      const next = prev.includes(partId) ? prev.filter((id) => id !== partId) : [...prev, partId];
      try {
        localStorage.setItem(watchLaterKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Auto-open Razorpay Checkout if redirected from /login?next=/dashboard?buy=1
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("buy") === "1") {
          setCheckoutOpen(true);
        }
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Cmd/Ctrl + K keyboard shortcut to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Note editing state
  const [editingPartId, setEditingPartId] = useState("");
  const [draftNote, setDraftNote] = useState("");
  const [noteStatus, setNoteStatus] = useState("");

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCourse(d.course || null);
        setHasPurchased(Boolean(d.hasPurchased));
        setPurchase(d.purchase || null);
        setProgressMap(d.progressMap || {});
        setNotesMap(d.notesMap || {});
        setProfile(d.userProfile || null);
        setAnnouncement(d.activeAnnouncement || null);
        if (d.trial) setTrial(d.trial);
        if (Array.isArray(d.allCourses)) setAllCourses(d.allCourses);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch("/api/course/lesson-content?allTags=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.tagsMap) setLessonTagsMap(d.tagsMap);
      })
      .catch(() => {});
  }, []);

  const allParts = useMemo(
    () => (course ? course.chapters.flatMap((c) => c.parts) : []),
    [course]
  );

  const completedCount = allParts.filter((p) => progressMap[p.id]?.completed).length;
  const totalParts = allParts.length;
  const progressPct = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;
  const resumePart = allParts.find((p) => !progressMap[p.id]?.completed) ?? allParts[0] ?? null;
  const resumeWatchedPct = resumePart
    ? progressMap[resumePart.id]?.completed
      ? 100
      : progressMap[resumePart.id]?.watchedPercent || 0
    : 0;
  const totalMinutes = Math.round(
    allParts.reduce((sum, p) => sum + (p.durationSeconds || 0), 0) / 60
  );
  const totalSlides = allParts.reduce((sum, p) => sum + (p.ebookPagesCount || 0), 0);
  const savedNotesCount = Object.keys(notesMap).length;

  const filteredParts = useMemo(() => {
    let list = allParts;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (notesMap[p.id]?.noteText || "").toLowerCase().includes(q)
      );
    }
    if (monthFilter) {
      const mLower = monthFilter.toLowerCase();
      list = list.filter((p) => {
        const tag = (lessonTagsMap[p.id]?.monthTag || "").toLowerCase();
        return tag === mLower || p.title.toLowerCase().includes(mLower.split(" ")[0]);
      });
    }
    if (topicFilter) {
      const tLower = topicFilter.toLowerCase();
      list = list.filter((p) => {
        const tag = (lessonTagsMap[p.id]?.topicTag || "").toLowerCase();
        return tag === tLower || p.title.toLowerCase().includes(tLower.split(" ")[0]);
      });
    }
    if (lessonFilter === "done") {
      list = list.filter((p) => progressMap[p.id]?.completed);
    } else if (lessonFilter === "active") {
      list = list.filter((p) => !progressMap[p.id]?.completed);
    } else if (lessonFilter === "saved") {
      list = list.filter((p) => watchLaterIds.includes(p.id));
    }
    return list;
  }, [
    allParts,
    notesMap,
    searchQuery,
    monthFilter,
    topicFilter,
    lessonTagsMap,
    lessonFilter,
    progressMap,
    watchLaterIds,
  ]);

  const masteryRows = useMemo(() => {
    if (!course) return [];
    if (course.chapters.length >= 3) {
      return course.chapters.slice(0, 4).map((ch, idx) => {
        const done = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
        const pct = ch.parts.length > 0 ? Math.round((done / ch.parts.length) * 100) : 0;
        return {
          id: ch.id,
          name: ch.title,
          initials: `C${idx + 1}`,
          pct,
          grad: THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length],
        };
      });
    }
    return allParts.slice(0, 4).map((pt, idx) => {
      const prog = progressMap[pt.id];
      const pct = prog?.completed ? 100 : prog?.watchedPercent || 0;
      return {
        id: pt.id,
        name: pt.title.replace(/^Part\s*\d+\s*[:–-]\s*/i, ""),
        initials: `P${idx + 1}`,
        pct,
        grad: THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length],
      };
    });
  }, [course, allParts, progressMap]);

  const displayName = profile?.name || user?.name || "Student";
  const displayFirstName = displayName.split(" ")[0] || "Student";
  const displayInitials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const displayEmail = profile?.email || user?.email || "";
  const displayRole = profile?.role || user?.role || "student";

  const saveNote = async (partId: string) => {
    setNoteStatus("Saving...");
    const res = await fetch("/api/course/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partId, noteText: draftNote }),
    });
    if (res.ok) {
      setNotesMap((prev) => {
        const next = { ...prev };
        if (draftNote.trim()) {
          next[partId] = { noteText: draftNote, updatedAt: new Date().toISOString() };
        } else {
          delete next[partId];
        }
        return next;
      });
      setNoteStatus("Saved privately to your account!");
      setTimeout(() => setNoteStatus(""), 2200);
    } else {
      setNoteStatus("Please sign in to save notes.");
    }
  };

  const practiceLinks = [
    { href: "/mock-tests", label: "Full Mock Tests", desc: "Timed SSC & Railway tests with negative marking", icon: ClipboardCheck, tone: "bg-violet-500/12 text-violet-700" },
    { href: "/daily", label: "Daily 5-MCQ Quiz", desc: "Quick daily revision & streak builder", icon: Flame, tone: "bg-amber-500/15 text-amber-700" },
    { href: "/flashcards", label: "Flashcards Deck", desc: "Flip cards with memory hooks", icon: Zap, tone: "bg-emerald-500/12 text-emerald-700" },
    { href: "/word-rain", label: "Word Rain Arcade", desc: "60-second fast recall mini-game", icon: Gamepad2, tone: "bg-orange-500/12 text-[#C2410C]" },
    { href: "/weak-topics", label: "Weak Topics", desc: "Focus on your most-missed areas", icon: AlertTriangle, tone: "bg-rose-500/12 text-rose-700" },
  ];

  return (
    <div className="min-h-full bg-[#F7F6F2] dark:bg-[#0E1217] text-[#18181B] dark:text-slate-100 flex flex-col transition-colors">
      {/* MAIN WORKSPACE CANVAS (framed by persistent left StudentSidebar) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP ALIGNED COMMAND BAR */}
        <header className="sticky top-0 z-20 bg-[#F7F6F2]/90 dark:bg-[#0E1217]/90 backdrop-blur-xl border-b border-stone-200/90 dark:border-white/[0.08]">
          <div className="h-16 px-4 sm:px-7 flex items-center justify-between gap-3 max-w-[1320px] mx-auto w-full">
            {/* Search Input */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lessons or your notes..."
                  className="w-full h-10 pl-10 pr-14 rounded-xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/10 text-sm text-[#18181B] dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0F5C4C]/30 transition-all shadow-2xs"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-stone-100 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-stone-400">
                    ⌘K
                  </kbd>
                )}
              </div>
            </div>

            {/* Top-Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <FocusSprintTimer />

              {!loading && !hasPurchased && course && (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#142620] px-3.5 py-2 text-xs font-extrabold shadow-2xs transition-colors cursor-pointer"
                >
                  <Crown className="h-3.5 w-3.5 fill-current" />
                  <span>Buy Premium</span>
                  <span className="hidden sm:inline font-mono">₹{course.priceInr}</span>
                </button>
              )}

              {resumePart && (
                <Link
                  href={`/course/${resumePart.id}`}
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white px-3.5 py-2 text-xs font-bold transition-colors shadow-2xs"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-amber-300" />
                  Resume
                </Link>
              )}

              <button
                type="button"
                onClick={() => setAiOpen(true)}
                title="Open Study Coach"
                className="relative h-9 w-9 rounded-xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/10 flex items-center justify-center text-stone-600 dark:text-slate-300 hover:text-[#0F5C4C] transition-colors cursor-pointer shadow-2xs"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
              </button>

              {(user || profile) && (
                <button
                  type="button"
                  onClick={() => setActiveTab("account")}
                  className={`hidden sm:inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-xl transition-colors cursor-pointer ${
                    hasPurchased
                      ? "bg-[#142620] border border-amber-400/60 text-white"
                      : "bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/10"
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-lg text-[10px] font-bold flex items-center justify-center ${
                      hasPurchased
                        ? "bg-amber-400 text-[#142620]"
                        : "bg-[#142620] text-white"
                    }`}
                  >
                    {hasPurchased ? <Crown className="h-3.5 w-3.5 fill-current" /> : displayInitials}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      hasPurchased ? "text-white" : "text-[#18181B] dark:text-white"
                    }`}
                  >
                    {displayFirstName}
                  </span>
                  {hasPurchased && (
                    <span className="rounded-md bg-amber-300 text-[#142620] px-1.5 py-0.5 text-[9px] font-extrabold">
                      PRO
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1320px] w-full mx-auto space-y-6">
          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-56 rounded-[32px] bg-white/70 dark:bg-white/5" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="h-28 rounded-[24px] bg-white/70 dark:bg-white/5" />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 h-80 rounded-[28px] bg-white/70 dark:bg-white/5" />
                <div className="lg:col-span-4 h-80 rounded-[28px] bg-white/70 dark:bg-white/5" />
              </div>
            </div>
          ) : !configured || !course ? (
            <div className="rounded-[28px] bg-white dark:bg-[#151B23] border border-black/[0.05] p-10 text-center space-y-4 shadow-sm">
              <h2 className="text-2xl font-bold">Course Not Connected Yet</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                No published course was found in Supabase. Make sure your database migrations and seed script have been applied.
              </p>
              <Link href="/">
                <Button variant="primary">Return Home</Button>
              </Link>
            </div>
          ) : (
            <>
              {/* LIVE ADMIN ANNOUNCEMENT BANNER */}
              {announcement && !dismissedBanner && (
                <div className="rounded-2xl bg-[#142620] p-4 sm:px-6 text-white shadow-xs flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="h-9 w-9 rounded-xl bg-amber-300 text-[#142620] flex items-center justify-center shrink-0 mt-0.5">
                      <Megaphone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm">{announcement.title}</p>
                      <p className="text-xs text-emerald-100/85 leading-relaxed">
                        {announcement.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {announcement.ctaLabel && (
                      <Link
                        href={announcement.ctaHref || "/course"}
                        className="rounded-xl bg-amber-300 text-[#142620] px-4 py-1.5 text-xs font-bold hover:bg-white transition-colors"
                      >
                        {announcement.ctaLabel} →
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setDismissedBanner(true)}
                      aria-label="Dismiss announcement"
                      className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 1: STUDIO OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6 animate-fade-slide-up">
                  {/* 3-DAY FREE TRIAL BANNER */}
                  {!hasPurchased && (
                    <div
                      className={`rounded-2xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 border ${
                        trial.expired
                          ? "bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-500/30 text-rose-950 dark:text-rose-100"
                          : "bg-amber-50/80 dark:bg-amber-500/10 border-amber-300/70 dark:border-amber-400/25 text-[#18181B] dark:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                            trial.expired
                              ? "bg-rose-600 text-white"
                              : "bg-amber-400 text-[#142620]"
                          }`}
                        >
                          <Timer className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-sm">
                            {trial.expired
                              ? "Your 3-Day Free Trial Has Ended"
                              : `3-Day Free Trial Active — ${trial.daysLeft} ${
                                  trial.daysLeft === 1 ? "Day" : "Days"
                                } Remaining`}
                          </p>
                          <p className="text-xs opacity-80">
                            {trial.expired
                              ? "Upgrade to Premium now to unlock all Micro-Topic Packs, HD lessons, and Slide E-Books."
                              : "Explore Micro-Topic Packs and preview lessons. Buy Premium once for full 1-year access."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white px-5 py-2.5 text-xs font-extrabold shadow-xs transition-colors cursor-pointer shrink-0"
                      >
                        <Crown className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                        Buy Premium — ₹{course.priceInr}
                      </button>
                    </div>
                  )}

                  {/* WELCOME & UP-NEXT HERO */}
                  <DashboardHeroBanner
                    firstName={displayFirstName}
                    hasPurchased={hasPurchased}
                    trial={trial}
                    expiresAt={purchase?.expiresAt}
                    progressPct={progressPct}
                    completedCount={completedCount}
                    totalParts={totalParts}
                    priceInr={course.priceInr}
                    originalPriceInr={course.originalPriceInr}
                    resumePart={resumePart}
                    resumeWatchedPct={resumeWatchedPct}
                    onUnlockClick={() => setCheckoutOpen(true)}
                  />

                  {/* PERSONAL EXAM COUNTDOWN & DAILY PACE TIP */}
                  <ExamCountdownWidget
                    userId={profile?.id || user?.id || "guest"}
                    completedCount={completedCount}
                    totalParts={totalParts}
                  />

                  {/* MAIN FEATURE: FEATURED MICRO-TOPIC PACKS SECTION */}
                  <section className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-5 sm:p-6 shadow-2xs space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#C2410C]/12 text-[#C2410C] dark:text-orange-300 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide">
                          <Sparkles className="h-3 w-3" /> Core Course Feature
                        </span>
                        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white mt-1">
                          5-Step Micro-Topic Packs
                        </h2>
                        <p className="text-xs text-stone-500 dark:text-slate-400">
                          Guided Voice Listen · Spaced Flashcards · Word Rain · Exam Quiz
                        </p>
                      </div>
                      <Link
                        href="/packs"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white px-4 py-2 text-xs font-bold transition-colors"
                      >
                        View All Packs ({microPacks.length}) <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                      {microPacks.slice(0, 4).map((mp, idx) => {
                        const bars = ["bg-[#0F5C4C]", "bg-[#C2410C]", "bg-[#B45309]", "bg-[#5B21B6]"];
                        return (
                          <Link
                            key={mp.id}
                            href={`/packs/${mp.slug}`}
                            className="group h-full rounded-xl border border-stone-200/90 dark:border-white/10 bg-[#FAF9F6] dark:bg-white/[0.02] hover:border-[#0F5C4C] overflow-hidden flex flex-col justify-between transition-colors"
                          >
                            <div>
                              <div className={`h-1.5 w-full ${bars[idx % bars.length]}`} />
                              <div className="p-4 space-y-2.5">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-bold text-[#0F5C4C] dark:text-teal-300">
                                    {mp.subject}
                                  </span>
                                  <span className="text-stone-500 font-semibold">
                                    ~{mp.estimatedMinutes} min
                                  </span>
                                </div>
                                <h3 className="font-serif text-lg font-bold text-[#18181B] dark:text-white group-hover:text-[#0F5C4C] dark:group-hover:text-teal-300 leading-snug">
                                  {mp.title}
                                </h3>
                                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                                    <Volume2 className="h-3 w-3" /> {mp.slides.length} slides
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/12 text-amber-800 dark:text-amber-300">
                                    <Layers className="h-3 w-3" /> {mp.flashcards.length} cards
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-500/12 text-[#C2410C] dark:text-orange-300">
                                    <CloudRain className="h-3 w-3" />{" "}
                                    {mp.wordRain.length || mp.flashcards.length} rain
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-500/12 text-violet-800 dark:text-violet-300">
                                    <HelpCircle className="h-3 w-3" /> {mp.quiz.length} quiz
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="px-4 py-2.5 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between text-xs font-bold text-[#0F5C4C] dark:text-teal-300">
                              <span>Start 5-Step Pack</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>

                  {/* 4 ALIGNED MULTI-COLOR KPI CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                    <SpotlightCard
                      maxTilt={0}
                      onClick={() => setActiveTab("curriculum")}
                      className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-4 sm:p-5 shadow-2xs cursor-pointer"
                    >
                      <div className="h-full flex flex-col justify-between gap-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                          <span>Course Progress</span>
                          <span className="h-8 w-8 rounded-xl bg-emerald-500/12 text-[#0F5C4C] dark:text-emerald-400 flex items-center justify-center">
                            <Trophy className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#18181B] dark:text-white leading-none">
                          {progressPct}%
                        </p>
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0F5C4C]"
                              style={{ width: `${Math.max(6, progressPct)}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
                            {completedCount} of {totalParts} lessons done
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={0}
                      onClick={() => router.push("/packs")}
                      className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-4 sm:p-5 shadow-2xs cursor-pointer"
                    >
                      <div className="h-full flex flex-col justify-between gap-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                          <span>Micro-Topic Packs</span>
                          <span className="h-8 w-8 rounded-xl bg-orange-500/12 text-[#C2410C] flex items-center justify-center">
                            <Sparkles className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#18181B] dark:text-white leading-none">
                          {microPacks.length}
                        </p>
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full bg-[#C2410C] w-full" />
                          </div>
                          <p className="text-[11px] text-[#C2410C] dark:text-orange-300 font-bold">
                            Listen · Cards · Word Rain →
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={0}
                      onClick={() => setActiveTab("notes")}
                      className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-4 sm:p-5 shadow-2xs cursor-pointer"
                    >
                      <div className="h-full flex flex-col justify-between gap-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                          <span>Private Notes</span>
                          <span className="h-8 w-8 rounded-xl bg-violet-500/12 text-violet-700 flex items-center justify-center">
                            <FileText className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#18181B] dark:text-white leading-none">
                          {savedNotesCount}
                        </p>
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-violet-600"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(8, Math.round((savedNotesCount / Math.max(1, totalParts)) * 100))
                                )}%`,
                              }}
                            />
                          </div>
                          <p className="text-[11px] text-violet-700 dark:text-violet-300 font-bold">
                            Open &amp; edit vault →
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={0}
                      onClick={() => setActiveTab("account")}
                      className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-4 sm:p-5 shadow-2xs cursor-pointer"
                    >
                      <div className="h-full flex flex-col justify-between gap-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                          <span>Account &amp; Billing</span>
                          <span className="h-8 w-8 rounded-xl bg-amber-500/15 text-[#B45309] flex items-center justify-center">
                            <Award className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-2xl font-bold text-[#18181B] dark:text-white leading-none pt-1">
                          {hasPurchased ? "Pro Pass" : "Preview"}
                        </p>
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                hasPurchased ? "bg-emerald-600 w-full" : "bg-amber-500 w-1/3"
                              }`}
                            />
                          </div>
                          <p className="text-[11px] text-stone-500 font-medium truncate">
                            {purchase?.expiresAt
                              ? `Valid till ${new Date(purchase.expiresAt).toLocaleDateString("en-IN")}`
                              : "Invoice, devices & profile"}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* MAIN 12-COLUMN ALIGNED GRID (items-start prevents uneven column stretching) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* FULL-WIDTH STUDY HUBS */}
                    <div className="lg:col-span-12 rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] shadow-2xs p-6 flex flex-col justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold tracking-tight text-[#18181B] dark:text-white">
                          Quick Practice Hubs
                        </h2>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Launch any active-recall mode in 1 click
                        </p>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                        <Link href="/packs" className="block group">
                          <Tilt3DCard
                            maxTilt={0}
                            className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#142620] text-white shadow-xs cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="h-9 w-9 rounded-lg bg-white/12 flex items-center justify-center">
                                <Sparkles className="h-4 w-4 text-amber-300" />
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-white/65" />
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-tight">Micro-Topic Packs</p>
                              <p className="text-[11px] text-emerald-100/80 mt-0.5">
                                Listen · Cards · Quiz
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        <Link
                          href={resumePart ? `/course/${resumePart.id}` : "/course"}
                          className="block group"
                        >
                          <Tilt3DCard
                            maxTilt={0}
                            className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#0F5C4C] text-white shadow-xs cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="h-9 w-9 rounded-lg bg-white/12 flex items-center justify-center">
                                <BookOpen className="h-4 w-4 text-white" />
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-white/65" />
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-tight">Video &amp; E-Books</p>
                              <p className="text-[11px] text-white/80 mt-0.5">
                                {totalParts} lessons · {totalSlides} slides
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        {hasPurchased ? (
                          <Link href="/word-rain" className="block group">
                            <Tilt3DCard
                              maxTilt={0}
                              className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#C2410C] text-white shadow-xs cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                                  <Gamepad2 className="h-4 w-4 text-amber-200" />
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-white/70" />
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Word Rain</p>
                                <p className="text-[11px] text-orange-100 mt-0.5">
                                  60s reflex arcade
                                </p>
                              </div>
                            </Tilt3DCard>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCheckoutOpen(true)}
                            className="text-left block group cursor-pointer"
                          >
                            <Tilt3DCard
                              maxTilt={0}
                              className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#C2410C] text-white shadow-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                                  <Gamepad2 className="h-4 w-4 text-amber-200" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-300 text-[#142620] px-2 py-0.5 text-[9px] font-extrabold">
                                  <Lock className="h-2.5 w-2.5" /> PRO
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Word Rain</p>
                                <p className="text-[11px] text-amber-100 mt-0.5">
                                  Premium · Free in Packs
                                </p>
                              </div>
                            </Tilt3DCard>
                          </button>
                        )}

                        {hasPurchased ? (
                          <Link href="/flashcards" className="block group">
                            <Tilt3DCard
                              maxTilt={0}
                              className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#92400E] text-white shadow-xs cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                                  <Layers className="h-4 w-4 text-amber-200" />
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-white/70" />
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Flashcards Deck</p>
                                <p className="text-[11px] text-amber-100 mt-0.5">
                                  Spaced memory deck
                                </p>
                              </div>
                            </Tilt3DCard>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCheckoutOpen(true)}
                            className="text-left block group cursor-pointer"
                          >
                            <Tilt3DCard
                              maxTilt={0}
                              className="h-32 sm:h-36 rounded-xl p-4 flex flex-col justify-between bg-[#92400E] text-white shadow-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                                  <Layers className="h-4 w-4 text-amber-200" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-300 text-[#142620] px-2 py-0.5 text-[9px] font-extrabold">
                                  <Lock className="h-2.5 w-2.5" /> PRO
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Flashcards Deck</p>
                                <p className="text-[11px] text-amber-100 mt-0.5">
                                  Premium · Free in Packs
                                </p>
                              </div>
                            </Tilt3DCard>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* BOTTOM-LEFT (8 COLS): FILTERABLE COURSE LESSONS & PROGRESS BARS */}
                    <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#151B23] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold tracking-tight text-[#142620] dark:text-white">
                            {searchQuery.trim()
                              ? `Matching Sprints (${filteredParts.length})`
                              : "2026 Video Sprints & Slide Decks"}
                          </h2>
                          <p className="text-xs text-slate-400">
                            Every lesson opens your HD video player + synced Slide E-Book
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {(
                            [
                              { id: "all", label: "All" },
                              { id: "active", label: "Up Next" },
                              { id: "saved", label: `★ Saved (${watchLaterIds.length})` },
                              { id: "done", label: "Completed" },
                            ] as { id: LessonFilter; label: string }[]
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setLessonFilter(f.id)}
                              className={`rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                                lessonFilter === f.id
                                  ? "bg-[#142620] dark:bg-[#0F5C4C] text-white"
                                  : "bg-[#F7F6F2] dark:bg-white/10 text-slate-500 dark:text-slate-300"
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* #3, #11, #15 PREMIUM PRACTICE, MOCK TESTS & WEAK TOPICS QUICK BAR */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          {
                            href: "/mock-tests",
                            label: "Full Mock Tests",
                            sub: "Timed SSC / Railway",
                            icon: ClipboardCheck,
                            color: "text-[#0F5C4C] bg-blue-600/10",
                          },
                          {
                            href: "/practice",
                            label: "Topic Quizzes",
                            sub: "Timed MCQ Drills",
                            icon: HelpCircle,
                            color: "text-emerald-600 bg-emerald-500/12",
                          },
                          {
                            href: "/weak-topics",
                            label: "Weak Topics",
                            sub: "Mistake Diagnostics",
                            icon: AlertTriangle,
                            color: "text-amber-600 bg-amber-500/15",
                          },
                        ].map((tool) => {
                          const Icon = tool.icon;
                          if (hasPurchased) {
                            return (
                              <Link
                                key={tool.href}
                                href={tool.href}
                                className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-[#F8F9FC] dark:bg-white/[0.03] hover:border-[#0F5C4C] p-3 flex items-center gap-3 transition-all group"
                              >
                                <span
                                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${tool.color}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#142620] dark:text-white truncate">
                                    {tool.label}
                                  </p>
                                  <p className="text-[10px] text-slate-500 truncate">{tool.sub}</p>
                                </div>
                              </Link>
                            );
                          }
                          return (
                            <button
                              key={tool.href}
                              type="button"
                              onClick={() => setCheckoutOpen(true)}
                              className="text-left rounded-2xl border border-amber-300/60 dark:border-amber-400/20 bg-amber-50/40 dark:bg-white/[0.03] p-3 flex items-center justify-between gap-2 transition-all cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${tool.color}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#142620] dark:text-white truncate">
                                    {tool.label}
                                  </p>
                                  <p className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold">
                                    Premium Only
                                  </p>
                                </div>
                              </div>
                              <Lock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            </button>
                          );
                        })}
                      </div>

                      {/* #13 MONTH & TOPIC FILTERS */}
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={monthFilter}
                          onChange={(e) => setMonthFilter(e.target.value)}
                          aria-label="Filter by month"
                          className="h-9 px-3 rounded-xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0E1217] text-xs font-bold text-[#142620] dark:text-white"
                        >
                          <option value="">All Months (Jan–Dec)</option>
                          {[
                            "January 2026",
                            "February 2026",
                            "March 2026",
                            "April 2026",
                            "May 2026",
                            "June 2026",
                            "July 2026",
                            "August 2026",
                            "September 2026",
                            "October 2026",
                            "November 2026",
                            "December 2026",
                          ].map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>

                        <select
                          value={topicFilter}
                          onChange={(e) => setTopicFilter(e.target.value)}
                          aria-label="Filter by topic"
                          className="h-9 px-3 rounded-xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0E1217] text-xs font-bold text-[#142620] dark:text-white"
                        >
                          <option value="">All Topics</option>
                          {[
                            "Appointments",
                            "Awards",
                            "Sports",
                            "Schemes",
                            "Polity",
                            "Economy & Budget",
                            "ISRO & Sci-Tech",
                            "Summits & Global",
                            "Defence",
                            "Environment",
                          ].map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>

                        {(monthFilter || topicFilter) && (
                          <button
                            type="button"
                            onClick={() => {
                              setMonthFilter("");
                              setTopicFilter("");
                            }}
                            className="text-xs font-bold text-[#0F5C4C] hover:underline px-2 cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {filteredParts.length === 0 ? (
                          <div className="py-10 text-center space-y-2">
                            <p className="text-sm font-semibold text-slate-400">
                              No lessons match your current filter.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery("");
                                setLessonFilter("all");
                              }}
                              className="text-xs font-bold text-[#0F5C4C] hover:underline cursor-pointer"
                            >
                              Reset filters
                            </button>
                          </div>
                        ) : (
                          filteredParts.slice(0, 6).map((pt, idx) => {
                            const prog = progressMap[pt.id];
                            const isDone = Boolean(prog?.completed);
                            const isLocked = !pt.isFreePreview && !hasPurchased;
                            const pct = isDone ? 100 : prog?.watchedPercent || 0;
                            const grad = THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length];

                            return (
                              <div
                                key={pt.id}
                                className="rounded-2xl border border-black/[0.05] dark:border-white/[0.06] bg-[#F8F9FC] dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] hover:border-[#0F5C4C]/30 hover:shadow-sm p-3.5 sm:px-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-all"
                              >
                                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                  <div
                                    className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${grad} text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                                  >
                                    0{idx + 1}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="font-bold text-sm text-[#142620] dark:text-white truncate">
                                        {pt.title}
                                      </p>
                                      {pt.isFreePreview && !hasPurchased && (
                                        <span className="rounded-full bg-[#FCD34D] text-[#142620] px-2 py-0.5 text-[10px] font-bold shrink-0">
                                          Free
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                                      <span>{Math.round(pt.durationSeconds / 60)} min video</span>
                                      <span>•</span>
                                      <span>{pt.ebookPagesCount} slides</span>
                                      {!isLocked && (
                                        <>
                                          <span className="hidden sm:inline">•</span>
                                          <div className="hidden sm:flex items-center gap-1.5 w-24">
                                            <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                              <div
                                                className={`h-full rounded-full ${
                                                  isDone ? "bg-emerald-500" : "bg-[#0F5C4C]"
                                                }`}
                                                style={{ width: `${Math.max(pct > 0 ? 12 : 0, pct)}%` }}
                                              />
                                            </div>
                                            <span className="font-mono text-[10px]">{pct}%</span>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleWatchLater(pt.id)}
                                    title={
                                      watchLaterIds.includes(pt.id)
                                        ? "Remove from Watch Later Queue"
                                        : "Save to Watch Later Queue"
                                    }
                                    className={`h-8 w-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                      watchLaterIds.includes(pt.id)
                                        ? "bg-amber-400/20 border-amber-400 text-amber-600 dark:text-amber-300"
                                        : "bg-white dark:bg-white/5 border-black/10 dark:border-white/10 text-slate-400 hover:text-[#0F5C4C]"
                                    }`}
                                  >
                                    <Bookmark
                                      className={`h-3.5 w-3.5 ${
                                        watchLaterIds.includes(pt.id) ? "fill-current" : ""
                                      }`}
                                    />
                                  </button>

                                  {isLocked ? (
                                    <button
                                      type="button"
                                      onClick={() => setCheckoutOpen(true)}
                                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <Lock className="h-3 w-3" /> Unlock
                                    </button>
                                  ) : (
                                    <Link
                                      href={`/course/${pt.id}`}
                                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                                        isDone
                                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500 hover:text-white"
                                          : "bg-[#142620] dark:bg-[#0F5C4C] text-white hover:bg-[#0F5C4C] shadow-xs"
                                      }`}
                                    >
                                      {isDone ? (
                                        <>
                                          <CheckCircle2 className="h-3.5 w-3.5" /> Rewatch
                                        </>
                                      ) : (
                                        <>
                                          <PlayCircle className="h-3.5 w-3.5" />{" "}
                                          {pct > 0 ? "Resume" : "Watch"}
                                        </>
                                      )}
                                    </Link>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {allParts.length > 6 && (
                        <div className="pt-1 text-right">
                          <button
                            type="button"
                            onClick={() => setActiveTab("curriculum")}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F5C4C] hover:underline cursor-pointer"
                          >
                            View Full {allParts.length}-Part Syllabus{" "}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* BOTTOM-RIGHT (4 COLS): DEDICATED COURSES & BENEFITS COLUMN */}
                    <SpotlightCard
                      maxTilt={0}
                      className={`lg:col-span-4 rounded-[28px] p-6 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] border ${
                        hasPurchased
                          ? "bg-gradient-to-b from-white via-amber-50/40 to-white dark:from-[#151B23] dark:to-[#151B23] border-amber-400/50"
                          : "bg-white dark:bg-[#151B23] border-black/[0.05] dark:border-white/[0.08]"
                      }`}
                    >
                      <div className="h-full flex flex-col justify-between gap-5">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                  hasPurchased
                                    ? "bg-amber-300 text-[#142620]"
                                    : "bg-[#FCD34D] text-[#142620]"
                                }`}
                              >
                                <Crown className="h-3 w-3" />
                                {hasPurchased ? "Your Premium Course" : "Courses & Benefits"}
                              </span>
                              <h2 className="text-lg font-bold tracking-tight text-[#142620] dark:text-white mt-1.5 leading-snug">
                                {course.title}
                              </h2>
                            </div>
                          </div>

                          <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] p-3.5 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {hasPurchased
                                ? "All Benefits Active On Your Account"
                                : "What You Get After Buying"}
                            </p>
                            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                              {[
                                `All ${totalParts} HD 15–20 min video lessons`,
                                `${totalSlides || 60}+ mobile swipeable Slide E-Books`,
                                "Daily 5-MCQ drills & Exam-Eve Cram Sheet",
                                "1 full year access on Phone + Laptop",
                                "VIP Premium Profile badge & GST Invoice",
                                "All new 2026 updates included free",
                              ].map((benefit) => (
                                <li key={benefit} className="flex items-start gap-2">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                  <span>{benefit}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Compact Module Progress Preview */}
                          <div className="space-y-2">
                            {masteryRows.slice(0, 2).map((row) => (
                              <div key={row.id} className="space-y-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-slate-600 dark:text-slate-300 truncate">
                                    {row.name}
                                  </span>
                                  <span className="font-mono font-bold text-[#0F5C4C]">
                                    {row.pct}%
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#142620] to-[#0F5C4C]"
                                    style={{ width: `${Math.max(row.pct > 0 ? 10 : 5, row.pct)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.07]">
                          {hasPurchased ? (
                            <div className="grid grid-cols-2 gap-2">
                              <Link
                                href="/course"
                                className="h-10 rounded-2xl bg-[#142620] dark:bg-[#0F5C4C] text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#0F5C4C] transition-colors"
                              >
                                Open Course <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                              {purchase?.id ? (
                                <a
                                  href={`/api/invoice/${purchase.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-10 rounded-2xl bg-amber-300/30 hover:bg-amber-300 text-[#142620] dark:text-amber-200 dark:hover:text-[#142620] text-xs font-bold flex items-center justify-center gap-1 transition-all"
                                >
                                  <Download className="h-3.5 w-3.5" /> Invoice
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab("notes")}
                                  className="h-10 rounded-2xl bg-[#F7F6F2] dark:bg-white/10 text-xs font-bold text-[#142620] dark:text-white cursor-pointer"
                                >
                                  My Notes
                                </button>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCheckoutOpen(true)}
                              className="w-full h-11 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:from-[#142620] hover:to-[#0F5C4C] text-[#142620] hover:text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                            >
                              <Crown className="h-4 w-4 fill-current" />
                              Buy Premium — ₹{course.priceInr}
                              {course.originalPriceInr > course.priceInr && (
                                <span className="line-through opacity-70 font-normal">
                                  ₹{course.originalPriceInr}
                                </span>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* DAILY 5-MCQ CHECK-IN + EXAM-EVE CRAM SHEET (PREMIUM EXCLUSIVE) */}
                  {hasPurchased ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      <div className="lg:col-span-7">
                        <DailyCheckInWidget userId={profile?.id || user?.id || "guest"} />
                      </div>
                      <div className="lg:col-span-5">
                        <CramSheetWidget userId={profile?.id || user?.id || "guest"} />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[28px] bg-white dark:bg-[#151B23] border border-amber-300/60 dark:border-amber-400/25 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <span className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-[#142620] flex items-center justify-center shrink-0 shadow-md">
                          <Lock className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                            <Crown className="h-3 w-3" /> Premium Tools Locked
                          </span>
                          <h3 className="text-lg font-bold text-[#142620] dark:text-white">
                            Word Rain, 3D Flashcards, Daily 5-MCQ &amp; Cram Sheet
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl">
                            These active-recall tools are exclusively unlocked for Premium members. Upgrade once to access every game, flashcard deck, daily MCQ streak, and exam-eve cram vault.
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => setCheckoutOpen(true)}
                        className="shrink-0"
                      >
                        <Crown className="h-4 w-4" /> Buy Premium — ₹{course.priceInr}
                      </Button>
                    </div>
                  )}

                  {/* MULTI-COURSE CATALOG (SHOWS ANY EXTRA COURSES LAUNCHED BY ADMIN) */}
                  {allCourses.length > 1 && (
                    <div className="rounded-[28px] bg-white dark:bg-[#151B23] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-7 space-y-4 shadow-sm">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FCD34D] text-[#142620] px-3 py-0.5 text-[11px] font-extrabold">
                          <Sparkles className="h-3 w-3" /> More Courses From InstantKA
                        </span>
                        <h3 className="font-serif text-2xl font-bold text-[#142620] dark:text-white mt-1.5">
                          Explore All Available Courses
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {allCourses.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F8F9FC] dark:bg-white/[0.03] p-5 flex flex-col justify-between gap-4"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-mono font-bold text-[#0F5C4C]">
                                  {c.partsCount} Lessons
                                </span>
                                {c.owned ? (
                                  <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                                    Owned
                                  </span>
                                ) : (
                                  <span className="font-mono text-sm font-extrabold text-[#142620] dark:text-white">
                                    ₹{c.priceInr}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-bold text-base text-[#142620] dark:text-white">
                                {c.title}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {c.subtitle}
                              </p>
                            </div>

                            {c.owned ? (
                              <Link
                                href={`/course?courseId=${c.id}`}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#142620] text-white text-xs font-bold hover:bg-[#0F5C4C] transition-colors"
                              >
                                Open Course <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setCheckoutTarget({
                                    courseId: c.id,
                                    title: c.title,
                                    priceInr: c.priceInr,
                                    originalPriceInr: c.originalPriceInr,
                                  });
                                  setCheckoutOpen(true);
                                }}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-[#142620] hover:to-[#0F5C4C] text-[#142620] hover:text-white text-xs font-extrabold transition-all cursor-pointer"
                              >
                                <Crown className="h-3.5 w-3.5" /> Buy Course — ₹{c.priceInr}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* COURSE ENTITLEMENTS & DELIVERABLES */}
                  <CourseIncludesCard
                    hasPurchased={hasPurchased}
                    totalParts={totalParts}
                    totalMinutes={totalMinutes}
                    totalSlides={totalSlides}
                    priceInr={course.priceInr}
                    originalPriceInr={course.originalPriceInr}
                    purchaseId={purchase?.id}
                    onUnlockClick={() => setCheckoutOpen(true)}
                    onGoLessons={() => setActiveTab("curriculum")}
                    onGoAccount={() => setActiveTab("account")}
                  />

                  {/* 3D VIRAL STUDENT REFERRAL CARD */}
                  <Tilt3DCard
                    maxTilt={0}
                    className="rounded-[28px] bg-gradient-to-r from-[#0F172A] via-[#142620] to-[#0F5C4C] p-6 sm:p-7 text-white shadow-xl border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5 max-w-xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCD34D] text-[#142620] px-3 py-0.5 text-[11px] font-bold">
                        <Share2 className="h-3 w-3" /> Share With Your Study Group
                      </span>
                      <h3 className="font-serif text-2xl font-bold">
                        Invite Study Partners ({profile?.referredCount || 0} Joined via Your Link)
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80">
                        Drop your personal link in WhatsApp or Telegram exam groups so friends can revise 2026 Current Affairs in 15-minute sprints.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                      <code className="rounded-2xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-mono text-[#FCD34D] truncate max-w-full">
                        {`${brandConfig.domain}/?ref=${profile?.referralCode || "IKA-2026"}`}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          const link = `${brandConfig.domain}/?ref=${
                            profile?.referralCode || "IKA-2026"
                          }`;
                          navigator.clipboard?.writeText(link).catch(() => {});
                          setRefCopied(true);
                          setTimeout(() => setRefCopied(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#142620] px-4 py-2.5 text-xs font-bold hover:bg-[#FCD34D] transition-colors cursor-pointer shrink-0"
                      >
                        {refCopied ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {refCopied ? "Copied!" : "Copy Link"}
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `I am revising 2026 Current Affairs on InstantKA with crisp 15-min video lessons + Slide E-Books! Check it out here: ${brandConfig.domain}/?ref=${
                            profile?.referralCode || "IKA-2026"
                          }`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FCD34D] text-[#142620] px-4 py-2.5 text-xs font-bold hover:bg-white transition-colors shrink-0"
                      >
                        WhatsApp Share
                      </a>
                    </div>
                  </Tilt3DCard>
                </div>
              )}

              {/* TAB: ALL COURSES CATALOG + STUDY HUB */}
              {activeTab === "courses" && (() => {
                const ownedList = allCourses.filter((c) => c.owned);
                const selectedCourse =
                  allCourses.find((c) => c.id === selectedHubCourseId) ||
                  ownedList[0] ||
                  allCourses[0] ||
                  null;

                return (
                <div className="space-y-6 animate-fade-slide-up">
                  <div>
                    <Badge variant="amber">InstantKA Course Store</Badge>
                    <h2 className="font-serif text-3xl font-bold text-[#142620] dark:text-white mt-1.5">
                      My Courses &amp; Study Hub ({allCourses.length})
                    </h2>
                    <p className="text-sm text-slate-500">
                      Select any owned course to launch lessons, mock tests, flashcards, and drills — or buy a new course below.
                    </p>
                  </div>

                  {/* Selected Course Study Hub ("What do you want to do?") */}
                  {selectedCourse && selectedCourse.owned && (
                    <div className="rounded-[28px] bg-white dark:bg-[#151B23] border border-emerald-500/25 p-6 space-y-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-white/10">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3 py-0.5 text-[11px] font-bold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Active Course Selected
                          </span>
                          <h3 className="font-serif text-2xl font-bold text-[#142620] dark:text-white mt-1.5">
                            {selectedCourse.title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Choose what you want to practice or study in this course:
                          </p>
                        </div>
                        <Link
                          href={`/course?courseId=${selectedCourse.id}`}
                          className="inline-flex items-center gap-2 rounded-full bg-[#142620] hover:bg-[#0F5C4C] text-white px-5 h-10 text-xs font-bold transition-colors"
                        >
                          <PlayCircle className="h-4 w-4" /> Open Video Lessons ({selectedCourse.partsCount})
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        <Link
                          href={`/course?courseId=${selectedCourse.id}`}
                          className="rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] p-4 hover:border-[#0F5C4C] transition-all flex items-start gap-3"
                        >
                          <span className="h-10 w-10 rounded-xl bg-blue-500/12 text-[#0F5C4C] flex items-center justify-center shrink-0">
                            <BookOpen className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#142620] dark:text-white">Lessons &amp; Slide E-Books</p>
                            <p className="text-xs text-slate-500 mt-0.5">Watch HD classes &amp; swipe slides</p>
                          </div>
                        </Link>
                        {practiceLinks.map((pl) => {
                          const Icon = pl.icon;
                          return (
                            <Link
                              key={pl.href}
                              href={pl.href}
                              className="rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] p-4 hover:border-[#0F5C4C] transition-all flex items-start gap-3"
                            >
                              <span className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${pl.tone}`}>
                                <Icon className="h-5 w-5" />
                              </span>
                              <div>
                                <p className="text-sm font-bold text-[#142620] dark:text-white">{pl.label}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{pl.desc}</p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {allCourses.length === 0 ? (
                    <div className="rounded-3xl bg-white dark:bg-[#151B23] border border-black/[0.06] p-8 text-center text-sm text-slate-500">
                      No published courses available yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {allCourses.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-[26px] border p-6 flex flex-col justify-between gap-5 shadow-sm bg-white dark:bg-[#151B23] ${
                            selectedCourse?.id === c.id && c.owned
                              ? "border-2 border-[#0F5C4C]"
                              : "border-black/[0.07] dark:border-white/10"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-[#0F5C4C]/10 text-[#0F5C4C] px-2.5 py-0.5 text-[11px] font-bold">
                                {c.partsCount} Lessons
                              </span>
                              {c.owned ? (
                                <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
                                  Owned
                                </span>
                              ) : (
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-mono text-base font-extrabold text-[#142620] dark:text-white">
                                    ₹{c.priceInr}
                                  </span>
                                  {c.originalPriceInr > c.priceInr && (
                                    <span className="font-mono text-xs line-through text-slate-400">
                                      ₹{c.originalPriceInr}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            <h3 className="font-serif text-xl font-bold text-[#142620] dark:text-white">
                              {c.title}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {c.subtitle || "Crisp video lessons, slide e-books, MCQs & flashcards."}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Link
                              href={`/course?courseId=${c.id}`}
                              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl border border-black/10 dark:border-white/15 bg-[#F8F9FC] dark:bg-white/5 text-[#142620] dark:text-white text-xs font-bold hover:bg-slate-100 transition-colors"
                            >
                              View Syllabus <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                            {c.owned ? (
                              <button
                                type="button"
                                onClick={() => setSelectedHubCourseId(c.id)}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#142620] text-white text-xs font-bold hover:bg-[#0F5C4C] transition-colors cursor-pointer"
                              >
                                {selectedCourse?.id === c.id ? "Selected Above ✓" : "Select & Study"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setCheckoutTarget({
                                    courseId: c.id,
                                    title: c.title,
                                    priceInr: c.priceInr,
                                    originalPriceInr: c.originalPriceInr,
                                  });
                                  setCheckoutOpen(true);
                                }}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-[#142620] hover:to-[#0F5C4C] text-[#142620] hover:text-white text-xs font-extrabold transition-all cursor-pointer"
                              >
                                <Crown className="h-3.5 w-3.5" /> Buy Course — ₹{c.priceInr}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                );
              })()}

              {/* TAB 2: FULL CURRICULUM */}
              {activeTab === "curriculum" && (
                <div className="space-y-5 animate-fade-slide-up">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Badge variant="amber">2026 Year-End Syllabus</Badge>
                      <h2 className="font-serif text-3xl font-bold text-[#142620] dark:text-white mt-1.5">
                        {course.title}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {completedCount} of {totalParts} lessons completed • {totalMinutes} minutes total
                      </p>
                    </div>
                    <Link href="/course">
                      <Button variant="outline" size="sm">
                        Open Standalone Player <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>

                  <CourseIncludesCard
                    hasPurchased={hasPurchased}
                    totalParts={totalParts}
                    totalMinutes={totalMinutes}
                    totalSlides={totalSlides}
                    priceInr={course.priceInr}
                    originalPriceInr={course.originalPriceInr}
                    onUnlockClick={() => setCheckoutOpen(true)}
                  />

                  {course.chapters.map((ch) => {
                    const chDone = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                    return (
                      <div
                        key={ch.id}
                        className="rounded-[28px] bg-white dark:bg-[#151B23] border border-black/[0.05] dark:border-white/[0.08] shadow-sm overflow-hidden"
                      >
                        <div className="p-5 sm:px-7 bg-[#F8F9FB] dark:bg-white/[0.03] border-b border-black/[0.05] dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-[#142620] dark:text-white">
                              {ch.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {ch.parts.length} video sprints + paired mobile slide decks
                            </p>
                          </div>
                          <span className="rounded-full bg-[#FCD34D] text-[#142620] px-3 py-1 text-xs font-bold">
                            {chDone} / {ch.parts.length} Completed
                          </span>
                        </div>

                        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                          {ch.parts.map((pt, idx) => {
                            const prog = progressMap[pt.id];
                            const isDone = Boolean(prog?.completed);
                            const prevPart = idx > 0 ? ch.parts[idx - 1] : null;
                            const lockedByAccess = !pt.isFreePreview && !hasPurchased;
                            const lockedByOrder =
                              course.sequentialUnlock &&
                              prevPart &&
                              !progressMap[prevPart.id]?.completed;
                            const isLocked = lockedByAccess || lockedByOrder;

                            return (
                              <div
                                key={pt.id}
                                className="p-4 sm:px-7 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F8F9FB] dark:hover:bg-white/[0.03] transition-colors"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  {isLocked ? (
                                    <Lock className="h-5 w-5 text-slate-400 shrink-0" />
                                  ) : isDone ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                                  ) : (
                                    <PlayCircle className="h-5 w-5 text-[#0F5C4C] shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="font-bold text-sm text-[#142620] dark:text-white">
                                        {pt.title}
                                      </p>
                                      {pt.isFreePreview && (
                                        <Badge variant="amber">Free Preview</Badge>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {Math.round(pt.durationSeconds / 60)} mins •{" "}
                                      {pt.ebookPagesCount} Slides
                                    </p>
                                  </div>
                                </div>

                                {isLocked ? (
                                  <button
                                    type="button"
                                    onClick={() => setCheckoutOpen(true)}
                                    className="cursor-pointer"
                                  >
                                    <Badge variant="amber">Unlock Course →</Badge>
                                  </button>
                                ) : (
                                  <Link
                                    href={`/course/${pt.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#142620] dark:bg-[#0F5C4C] text-white px-4 py-1.5 text-xs font-bold hover:bg-[#0F5C4C] transition-colors"
                                  >
                                    {isDone ? "Rewatch" : "Start Sprint"}
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: PRIVATE REVISION NOTES VAULT */}
              {activeTab === "notes" && (
                <div className="space-y-5 animate-fade-slide-up">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <Badge variant="violet">Cloud-Synced Study Vault</Badge>
                      <h2 className="font-serif text-3xl font-bold text-[#142620] dark:text-white mt-1.5">
                        My Private Revision Notes
                      </h2>
                      <p className="text-sm text-slate-500">
                        Every note syncs privately to your account across phone and laptop.
                      </p>
                    </div>

                    <div className="inline-flex rounded-full bg-white dark:bg-[#151B23] border border-black/[0.06] dark:border-white/10 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setNotesOnlySaved(false)}
                        className={`rounded-full px-3.5 py-1.5 transition-all cursor-pointer ${
                          !notesOnlySaved
                            ? "bg-[#142620] dark:bg-[#0F5C4C] text-white"
                            : "text-slate-500"
                        }`}
                      >
                        All Lessons ({allParts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotesOnlySaved(true)}
                        className={`rounded-full px-3.5 py-1.5 transition-all cursor-pointer ${
                          notesOnlySaved
                            ? "bg-[#142620] dark:bg-[#0F5C4C] text-white"
                            : "text-slate-500"
                        }`}
                      >
                        Saved Notes ({savedNotesCount})
                      </button>
                    </div>
                  </div>

                  {noteStatus && (
                    <div className="rounded-2xl bg-emerald-500/12 border border-emerald-500/25 px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {noteStatus}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {allParts
                      .filter((pt) => (notesOnlySaved ? Boolean(notesMap[pt.id]) : true))
                      .map((pt) => {
                        const existing = notesMap[pt.id];
                        const isEditing = editingPartId === pt.id;
                        return (
                          <SpotlightCard
                            key={pt.id}
                            maxTilt={0}
                            className="rounded-[24px] bg-white dark:bg-[#151B23] border border-black/[0.05] dark:border-white/[0.08] p-5 shadow-sm"
                          >
                            <div className="h-full flex flex-col justify-between gap-3">
                              <div className="space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                  <Link
                                    href={`/course/${pt.id}`}
                                    className="font-bold text-sm text-[#142620] dark:text-white hover:text-[#0F5C4C]"
                                  >
                                    {pt.title}
                                  </Link>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${
                                      existing
                                        ? "bg-[#FCD34D] text-[#142620]"
                                        : "bg-slate-100 dark:bg-white/10 text-slate-500"
                                    }`}
                                  >
                                    {existing ? "Synced" : "Empty"}
                                  </span>
                                </div>

                                {isEditing ? (
                                  <div className="space-y-2.5">
                                    {/* Quick 1-Tap Note Starter Chips */}
                                    <div className="flex flex-wrap gap-1.5">
                                      {[
                                        { label: "+ Memory Hook", prefix: "⚡ Hook: " },
                                        { label: "+ Key Article/Date", prefix: "📌 Fact: " },
                                        { label: "+ Exam Trap", prefix: "⚠️ Watch out: " },
                                      ].map((tpl) => (
                                        <button
                                          key={tpl.label}
                                          type="button"
                                          onClick={() =>
                                            setDraftNote((prev) =>
                                              prev
                                                ? `${prev}\n${tpl.prefix}`
                                                : tpl.prefix
                                            )
                                          }
                                          className="rounded-full bg-[#0F5C4C]/10 text-[#0F5C4C] dark:text-blue-300 px-2.5 py-0.5 text-[10px] font-bold hover:bg-[#0F5C4C] hover:text-white transition-colors cursor-pointer"
                                        >
                                          {tpl.label}
                                        </button>
                                      ))}
                                    </div>

                                    <textarea
                                      rows={4}
                                      value={draftNote}
                                      onChange={(e) => setDraftNote(e.target.value)}
                                      placeholder="Write key dates, articles, or memory hooks..."
                                      className="w-full rounded-2xl border border-black/10 dark:border-white/10 bg-[#F6F7FA] dark:bg-[#0E1217] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C4C]/30"
                                    />
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={async () => {
                                          await saveNote(pt.id);
                                          setEditingPartId("");
                                        }}
                                      >
                                        <Save className="h-3.5 w-3.5" /> Save Note
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setEditingPartId("")}
                                      >
                                        Cancel
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap leading-relaxed min-h-[52px]">
                                    {existing?.noteText ||
                                      "No revision note written for this lesson yet. Tap Add Note to jot down dates or memory hooks."}
                                  </p>
                                )}
                              </div>

                              {!isEditing && (
                                <div className="flex items-center justify-between pt-3 border-t border-black/[0.05] dark:border-white/[0.07]">
                                  <span className="text-[11px] text-slate-400">
                                    {existing?.updatedAt
                                      ? `Updated ${new Date(existing.updatedAt).toLocaleDateString(
                                          "en-IN"
                                        )}`
                                      : "Private to your account"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingPartId(pt.id);
                                      setDraftNote(existing?.noteText || "");
                                    }}
                                    className="rounded-full bg-[#F7F6F2] dark:bg-white/10 hover:bg-[#142620] hover:text-white px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    {existing ? "Edit Note" : "+ Add Note"}
                                  </button>
                                </div>
                              )}
                            </div>
                          </SpotlightCard>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* TAB 5: RICH STUDENT SETTINGS & ACCOUNT */}
              {activeTab === "account" && (
                <div className="animate-fade-slide-up">
                  <StudentSettingsPanel
                    displayName={displayName}
                    displayEmail={displayEmail}
                    initialPhone={profile?.phone || ""}
                    displayRole={displayRole}
                    hasPurchased={hasPurchased}
                    trial={trial}
                    coursePriceInr={course.priceInr}
                    originalPriceInr={course.originalPriceInr}
                    purchase={purchase}
                    onUnlockClick={() => setCheckoutOpen(true)}
                    onProfileUpdated={(newName, newPhone) => {
                      setProfile((prev) =>
                        prev
                          ? { ...prev, name: newName, phone: newPhone }
                          : {
                              id: user?.id || "",
                              name: newName,
                              email: displayEmail,
                              phone: newPhone,
                              role: displayRole,
                            }
                      );
                    }}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* INTERACTIVE 3D AI STUDY COPILOT DRAWER */}
      {aiOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-end p-4">
          <div className="w-full max-w-md rounded-[30px] bg-white dark:bg-[#151B23] border border-black/10 dark:border-white/15 shadow-2xl p-6 space-y-5 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#142620] via-[#0F5C4C] to-[#14B8A6] text-white font-bold text-xs flex items-center justify-center shadow-[0_8px_24px_rgba(15, 92, 76,0.45)]">
                  AI
                </span>
                <div>
                  <h3 className="font-bold text-base text-[#142620] dark:text-white">
                    InstantKA Study Copilot
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Personalized exam coaching from your live progress
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Interactive Prompt Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "next", label: "Next Best Step" },
                { id: "sprint", label: "15-Min Plan" },
                { id: "hook", label: "Quick Memory Hook" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCopilotPrompt(p.id as "next" | "sprint" | "hook")}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    copilotPrompt === p.id
                      ? "bg-[#142620] dark:bg-[#0F5C4C] text-white"
                      : "bg-[#F7F6F2] dark:bg-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Dynamic Copilot Answer Card */}
            <div
              key={copilotPrompt}
              className="rounded-2xl bg-gradient-to-br from-[#142620] via-[#1D3B32] to-[#0F5C4C] p-5 text-white space-y-3 animate-fade-slide-up"
            >
              {copilotPrompt === "next" && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FCD34D]">
                    <Sparkles className="h-3.5 w-3.5" /> Highest-ROI Next Step
                  </div>
                  <p className="text-sm font-semibold leading-relaxed">
                    {resumePart
                      ? `Complete "${resumePart.title}" (${Math.round(
                          resumePart.durationSeconds / 60
                        )} min) + skim its ${
                          resumePart.ebookPagesCount
                        } slides to push your overall mastery to ${Math.min(
                          100,
                          Math.round(((completedCount + 1) / Math.max(1, totalParts)) * 100)
                        )}%.`
                      : "You've completed every lesson! Do today's 60-second Daily 5-MCQ drill to lock in retention."}
                  </p>
                  {resumePart && (
                    <Link
                      href={`/course/${resumePart.id}`}
                      onClick={() => setAiOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FCD34D] text-[#142620] px-4 py-1.5 text-xs font-bold hover:bg-white transition-colors"
                    >
                      Open Lesson Now <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </>
              )}

              {copilotPrompt === "sprint" && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FCD34D]">
                    <Zap className="h-3.5 w-3.5" /> Your 15-Minute Focus Protocol
                  </div>
                  <ul className="space-y-1.5 text-xs text-white/90 leading-relaxed">
                    <li>1. Start the 15:00 timer in your top bar.</li>
                    <li>2. Watch 10 mins of video at 1.25× speed without pausing.</li>
                    <li>3. Spend 3 mins swiping the paired Slide E-Book.</li>
                    <li>4. Jot 1 Memory Hook into your Private Notes Vault.</li>
                  </ul>
                </>
              )}

              {copilotPrompt === "hook" && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FCD34D]">
                    <Flame className="h-3.5 w-3.5" /> High-Yield Exam Hook
                  </div>
                  <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                    <strong>Article 324 (ECI) vs Article 148 (CAG):</strong> Both hold a tenure of{" "}
                    <span className="text-[#FCD34D] font-bold">6 years or up to age 65</span>{" "}
                    (whichever is earlier) — a classic UPSC/SSC comparison trap!
                  </p>
                </>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Quick Studio Jumps
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("notes");
                  setAiOpen(false);
                }}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F7F6F2] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-bold cursor-pointer transition-colors"
              >
                <span>Open my {savedNotesCount} saved revision notes</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0F5C4C]" />
              </button>
              {hasPurchased ? (
                <Link
                  href="/word-rain"
                  onClick={() => setAiOpen(false)}
                  className="w-full flex items-center justify-between rounded-2xl bg-[#F7F6F2] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-bold transition-colors"
                >
                  <span>Play 60s Word Rain recall arcade</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0F5C4C]" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAiOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full flex items-center justify-between rounded-2xl bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 px-4 py-3 text-xs font-bold text-amber-800 dark:text-amber-300 transition-colors cursor-pointer"
                >
                  <span>Unlock Word Rain &amp; Flashcards (Premium)</span>
                  <Crown className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {course && (
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => {
            setCheckoutOpen(false);
            setCheckoutTarget(null);
          }}
          courseId={checkoutTarget?.courseId || course.id}
          courseTitle={checkoutTarget?.title || course.title}
          priceInr={checkoutTarget?.priceInr ?? course.priceInr}
          originalPriceInr={checkoutTarget?.originalPriceInr ?? course.originalPriceInr}
        />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] dark:bg-[#0E1217] p-6 animate-pulse" />
      }
    >
      <DashboardPageInner />
    </Suspense>
  );
}
