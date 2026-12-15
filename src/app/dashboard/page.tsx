"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  BookOpen,
  FileText,
  Trophy,
  User,
  Search,
  Bell,
  PlayCircle,
  CheckCircle2,
  Lock,
  Clock,
  ArrowRight,
  Download,
  Save,
  Sparkles,
  Gamepad2,
  LogOut,
  X,
  ExternalLink,
  BarChart2,
  Compass,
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
  MessageSquare,
  ClipboardCheck,
  AlertTriangle,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StarLadder } from "@/components/ui/StarLadder";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { RadarMastery3D, type RadarAxis } from "@/components/dashboard/RadarMastery3D";
import { DailyCheckInWidget } from "@/components/dashboard/DailyCheckInWidget";
import { CramSheetWidget } from "@/components/dashboard/CramSheetWidget";
import { CourseIncludesCard } from "@/components/dashboard/CourseIncludesCard";
import { StudentSettingsPanel } from "@/components/dashboard/StudentSettingsPanel";
import {
  DashboardHeroBanner,
  type TrialStatus,
} from "@/components/dashboard/DashboardHeroBanner";
import { FocusSprintTimer } from "@/components/dashboard/FocusSprintTimer";
import { StudentDoubtsPanel } from "@/components/dashboard/StudentDoubtsPanel";
import { WeeklyReportCard } from "@/components/dashboard/WeeklyReportCard";
import { ExamCountdownWidget } from "@/components/dashboard/ExamCountdownWidget";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

type DashboardTab = "overview" | "courses" | "curriculum" | "notes" | "doubts" | "progress" | "account";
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
  "from-[#141B5E] to-[#2563EB]",
  "from-emerald-600 to-teal-500",
  "from-violet-600 to-purple-500",
  "from-sky-600 to-blue-500",
  "from-amber-500 to-orange-500",
  "from-indigo-600 to-blue-600",
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [selectedHubCourseId, setSelectedHubCourseId] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chartMode, setChartMode] = useState<"radar" | "bars">("radar");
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

  const avgWatchPct = useMemo(() => {
    if (totalParts === 0) return 0;
    const sum = allParts.reduce((acc, p) => {
      const prog = progressMap[p.id];
      if (prog?.completed) return acc + 100;
      return acc + (prog?.watchedPercent || 0);
    }, 0);
    return Math.round(sum / totalParts);
  }, [allParts, progressMap, totalParts]);

  const radarAxes: RadarAxis[] = useMemo(() => {
    if (allParts.length >= 6) {
      return allParts.slice(0, 6).map((pt, i) => {
        const prog = progressMap[pt.id];
        const pct = prog?.completed ? 100 : Math.max(22, prog?.watchedPercent || 22);
        const shortLabel =
          pt.title.replace(/^Part\s*\d+\s*[:–-]\s*/i, "").split(" ")[0] || `Part ${i + 1}`;
        return {
          label: shortLabel.slice(0, 12),
          value: pct,
          detail: prog?.completed ? "Completed" : `${prog?.watchedPercent || 0}% watched`,
        };
      });
    }
    const labels = ["Polity", "Economy", "Sci-Tech", "Awards", "Summits", "Revision"];
    return labels.map((label, i) => {
      const pt = allParts[i];
      const prog = pt ? progressMap[pt.id] : undefined;
      const pct = prog?.completed
        ? 100
        : prog?.watchedPercent
        ? Math.max(24, prog.watchedPercent)
        : Math.max(24, progressPct);
      return {
        label,
        value: pct,
        detail: pt ? pt.title : `${progressPct}% overall`,
      };
    });
  }, [allParts, progressMap, progressPct]);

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

  const railItems: {
    id: DashboardTab;
    label: string;
    short: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Studio Overview", short: "Studio", icon: LayoutGrid },
    {
      id: "courses",
      label: "All Courses",
      short: "Courses",
      badge: allCourses.length || undefined,
      icon: Compass,
    },
    {
      id: "curriculum",
      label: "Course Lessons",
      short: "Lessons",
      badge: totalParts || undefined,
      icon: BookOpen,
    },
    {
      id: "notes",
      label: "Revision Notes",
      short: "Notes",
      badge: savedNotesCount || undefined,
      icon: FileText,
    },
    { id: "doubts", label: "Ask a Doubt", short: "Doubts", icon: MessageSquare },
    { id: "progress", label: "Mastery & Report", short: "Mastery", icon: Trophy },
    { id: "account", label: "Settings & Profile", short: "Settings", icon: User },
  ];

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const practiceLinks = [
    { href: "/mock-tests", label: "Full Mock Tests", desc: "Timed SSC & Railway tests with negative marking", icon: ClipboardCheck, tone: "bg-violet-500/12 text-violet-600" },
    { href: "/daily", label: "Daily 5-MCQ Quiz", desc: "Quick daily revision & streak builder", icon: Flame, tone: "bg-amber-500/15 text-amber-600" },
    { href: "/flashcards", label: "3D Flashcards", desc: "Flip cards with memory hooks", icon: Zap, tone: "bg-emerald-500/12 text-emerald-600" },
    { href: "/word-rain", label: "Word Rain Arcade", desc: "60-second fast recall mini-game", icon: Gamepad2, tone: "bg-sky-500/12 text-sky-600" },
    { href: "/weak-topics", label: "Weak Topics", desc: "Focus on your most-missed areas", icon: AlertTriangle, tone: "bg-rose-500/12 text-rose-600" },
  ];

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* FLOATING GLASS STUDIO DOCK RAIL (DESKTOP) */}
      <aside className="hidden md:flex md:w-[92px] md:my-3 md:ml-3 flex-col items-center justify-between py-5 rounded-[28px] bg-white/95 dark:bg-[#121A2B]/95 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_50px_-18px_rgba(20,27,94,0.16)] sticky top-3 h-[calc(100vh-24px)] shrink-0 z-30">
        {/* Top Brand Mark */}
        <Link
          href="/"
          title={`${brandConfig.name} — Back to Home`}
          className="flex flex-col items-center gap-1 group"
        >
          <BrandLogo
            variant="icon"
            className="h-11 w-11 rounded-2xl shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="text-[10px] font-bold tracking-tight text-[#141B5E] dark:text-slate-300">
            Studio
          </span>
        </Link>

        {/* Center Navigation Icons with Micro-Badges */}
        <nav className="flex flex-col items-center gap-2" aria-label="Dashboard Navigation">
          {railItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => setActiveTab(item.id)}
                className="relative flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
              >
                <span
                  className={`relative h-11 w-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-br from-[#141B5E] to-[#2563EB] text-white shadow-[0_10px_22px_-5px_rgba(37,99,235,0.55)] scale-105"
                      : "text-slate-500 dark:text-slate-400 bg-transparent group-hover:bg-[#F2F3F7] dark:group-hover:bg-white/10 group-hover:text-[#141B5E] dark:group-hover:text-white"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center ${
                        active
                          ? "bg-[#C9F269] text-[#141B5E]"
                          : "bg-[#2563EB]/12 text-[#2563EB] dark:bg-white/15 dark:text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] font-bold transition-colors ${
                    active
                      ? "text-[#141B5E] dark:text-white"
                      : "text-slate-400 group-hover:text-[#141B5E] dark:group-hover:text-white"
                  }`}
                >
                  {item.short}
                </span>
              </button>
            );
          })}

          {/* Always-visible Buy Premium Button in Dock (auto-removed once purchased) */}
          {!loading && !hasPurchased && course && (
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              title="Buy Premium Course"
              className="mt-1 flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
            >
              <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-[#141B5E] flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(245,158,11,0.65)] group-hover:scale-110 transition-transform">
                <Crown className="h-5 w-5 fill-current" />
              </span>
              <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                Premium
              </span>
            </button>
          )}
        </nav>

        {/* Bottom Fullscreen + AI Copilot Reactor Orb */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
            className="flex flex-col items-center gap-0.5 group cursor-pointer focus:outline-none"
          >
            <span className="h-9 w-9 rounded-xl bg-[#F2F3F7] dark:bg-white/10 text-slate-600 dark:text-slate-300 group-hover:bg-[#141B5E] group-hover:text-white flex items-center justify-center transition-colors">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </span>
            <span className="text-[9px] font-bold text-slate-400 group-hover:text-[#141B5E] dark:group-hover:text-white">
              {isFullscreen ? "Exit" : "Full"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAiOpen(true)}
          title="Open InstantKA Study Copilot"
          className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
        >
          <span className="relative h-12 w-12 rounded-full flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#2563EB] via-sky-400 to-[#C9F269] blur-md opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"
            />
            <span className="relative h-11 w-11 rounded-full bg-gradient-to-br from-[#141B5E] via-[#2563EB] to-[#38BDF8] text-white font-bold text-xs tracking-wider shadow-[inset_0_2px_6px_rgba(255,255,255,0.5),0_8px_20px_rgba(37,99,235,0.45)] flex items-center justify-center group-hover:scale-105 transition-transform">
              AI
            </span>
          </span>
          <span className="text-[10px] font-bold text-[#2563EB] dark:text-blue-400">Copilot</span>
        </button>
        </div>
      </aside>

      {/* MAIN STUDIO CANVAS */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP GLASS COMMAND BAR */}
        <header className="sticky top-0 z-20 bg-[#F2F3F7]/85 dark:bg-[#0B101B]/85 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-7 flex items-center justify-between gap-3 max-w-[1440px] mx-auto w-full">
            {/* Search Input with Cmd+K Hint */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <Link href="/" className="md:hidden shrink-0">
                <BrandLogo variant="icon" className="h-9 w-9 rounded-xl" />
              </Link>
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lessons or your notes..."
                  className="w-full h-10 pl-10 pr-14 rounded-2xl bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 text-sm text-[#181A1F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 transition-all shadow-xs"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-[#F2F3F7] dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    ⌘K
                  </kbd>
                )}
              </div>
            </div>

            {/* Top-Right Studio Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Live 15-Minute Pomodoro Focus Sprint Timer */}
              <FocusSprintTimer />

              {/* Always-Visible Buy Premium CTA (disappears automatically after purchase) */}
              {!loading && !hasPurchased && course && (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:from-[#141B5E] hover:to-[#2563EB] text-[#141B5E] hover:text-white px-3.5 py-1.5 text-xs font-extrabold shadow-[0_6px_18px_-4px_rgba(245,158,11,0.6)] transition-all cursor-pointer"
                >
                  <Crown className="h-3.5 w-3.5 fill-current" />
                  <span>Buy Premium</span>
                  <span className="hidden sm:inline font-mono">₹{course.priceInr}</span>
                </button>
              )}

              {/* Quick Resume Pill */}
              {resumePart && (
                <Link
                  href={`/course/${resumePart.id}`}
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#141B5E] dark:bg-[#2563EB] text-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#2563EB] transition-colors shadow-xs"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-[#C9F269]" />
                  Resume
                </Link>
              )}

              <ThemeToggle />

              <button
                type="button"
                onClick={() => setAiOpen(true)}
                title="Open Study Copilot"
                className="relative h-9 w-9 rounded-full bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#2563EB] transition-colors cursor-pointer shadow-xs"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#2563EB]" />
              </button>

              {user || profile ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("account")}
                    className={`hidden sm:inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full transition-all cursor-pointer ${
                      hasPurchased
                        ? "bg-gradient-to-r from-[#141B5E] via-[#1E3A8A] to-[#2563EB] border border-amber-400/70 text-white shadow-[0_6px_18px_-4px_rgba(245,158,11,0.45)]"
                        : "bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 hover:border-[#2563EB]/40 shadow-xs"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                        hasPurchased
                          ? "bg-gradient-to-br from-amber-300 to-yellow-500 text-[#141B5E] ring-2 ring-amber-300/60"
                          : "bg-gradient-to-br from-[#141B5E] to-[#2563EB] text-white"
                      }`}
                    >
                      {hasPurchased ? <Crown className="h-3.5 w-3.5 fill-current" /> : displayInitials}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        hasPurchased ? "text-white" : "text-[#141B5E] dark:text-white"
                      }`}
                    >
                      {displayFirstName}
                    </span>
                    {hasPurchased && (
                      <span className="rounded-full bg-amber-300 text-[#141B5E] px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider">
                        PRO
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      router.push("/login");
                    }}
                    title="Sign Out"
                    className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shadow-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="primary" size="sm">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Tab Strip */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-3">
            {railItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-[#141B5E] dark:bg-[#2563EB] text-white shadow-sm"
                      : "bg-white dark:bg-[#121A2B] text-slate-600 dark:text-slate-300 border border-black/[0.05]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.short}
                </button>
              );
            })}
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto space-y-6">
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
            <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] p-10 text-center space-y-4 shadow-sm">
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
                <div className="rounded-[24px] bg-gradient-to-r from-[#141B5E] via-[#1D2B6F] to-[#2563EB] p-4 sm:px-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4 animate-fade-slide-up">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="h-9 w-9 rounded-xl bg-[#C9F269] text-[#141B5E] flex items-center justify-center shrink-0 mt-0.5">
                      <Megaphone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm">{announcement.title}</p>
                      <p className="text-xs text-white/85 leading-relaxed">
                        {announcement.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {announcement.ctaLabel && (
                      <Link
                        href={announcement.ctaHref || "/course"}
                        className="rounded-full bg-white text-[#141B5E] px-4 py-1.5 text-xs font-bold hover:bg-[#C9F269] transition-colors"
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
                  {/* 3-DAY FREE TRIAL BANNER (AUTO-REMOVED ONCE PREMIUM PURCHASED) */}
                  {!hasPurchased && (
                    <div
                      className={`rounded-[24px] p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 border ${
                        trial.expired
                          ? "bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-500/30 text-rose-950 dark:text-rose-100"
                          : "bg-gradient-to-r from-amber-50 via-yellow-50 to-blue-50 dark:from-amber-500/10 dark:to-blue-500/10 border-amber-300/70 dark:border-amber-400/25 text-[#141B5E] dark:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 ${
                            trial.expired
                              ? "bg-rose-500 text-white"
                              : "bg-gradient-to-br from-amber-400 to-yellow-500 text-[#141B5E]"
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
                              ? "Upgrade to Premium now to unlock all 2026 HD lessons, mobile Slide E-Books, and 1 full year of access."
                              : "Enjoy exploring InstantKA! Buy Premium once to unlock every locked lesson, Slide E-Book, VIP Profile badge & GST Invoice."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#141B5E] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold shadow-md transition-colors cursor-pointer shrink-0"
                      >
                        <Crown className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                        Buy Premium — ₹{course.priceInr}
                      </button>
                    </div>
                  )}

                  {/* CINEMATIC 3D WELCOME & UP-NEXT SPRINT HERO */}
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

                  {/* MICRO-TOPIC PACKS LAUNCHER (LISTEN · FLASHCARDS · WORD RAIN · QUIZ) */}
                  <Link
                    href="/packs"
                    className="group block rounded-[24px] bg-gradient-to-r from-[#141B5E] via-[#1D3B8B] to-[#2563EB] p-5 sm:p-6 text-white shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
                          <Sparkles className="h-3 w-3" /> 5-Step Micro-Topic Packs
                        </span>
                        <h3 className="font-serif text-lg sm:text-xl font-bold tracking-tight">
                          Listen (Free AI Voice) · Flashcards · Word Rain · Quiz
                        </h3>
                        <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl">
                          Master bite-sized exam topics in 10 minutes with interactive visuals,
                          hands-free voice narration, spaced flashcards, and Word Rain sprints.
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C9F269] group-hover:bg-white text-[#141B5E] px-5 py-3 text-xs sm:text-sm font-extrabold shrink-0 transition-colors">
                        Open Micro-Packs <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>

                  {/* 4 INTERACTIVE SPOTLIGHT KPI CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <SpotlightCard
                      maxTilt={5}
                      onClick={() => setActiveTab("progress")}
                      className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-4 sm:p-5 shadow-xs cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Mastery Progress</span>
                          <span className="h-8 w-8 rounded-xl bg-blue-600/10 text-[#2563EB] flex items-center justify-center">
                            <Trophy className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white leading-none">
                          {progressPct}%
                        </p>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
                            style={{ width: `${Math.max(6, progressPct)}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                          {completedCount} of {totalParts} lessons done
                        </p>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={5}
                      onClick={() => setActiveTab("curriculum")}
                      className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-4 sm:p-5 shadow-xs cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Sprint Runtime</span>
                          <span className="h-8 w-8 rounded-xl bg-emerald-500/12 text-emerald-600 flex items-center justify-center">
                            <Clock className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white leading-none">
                          {totalMinutes}m
                        </p>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${Math.max(10, avgWatchPct)}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          + {totalSlides} mobile e-book slides
                        </p>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={5}
                      onClick={() => setActiveTab("notes")}
                      className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-4 sm:p-5 shadow-xs cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Private Notes</span>
                          <span className="h-8 w-8 rounded-xl bg-violet-500/12 text-violet-600 flex items-center justify-center">
                            <FileText className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white leading-none">
                          {savedNotesCount}
                        </p>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-violet-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(8, Math.round((savedNotesCount / Math.max(1, totalParts)) * 100))
                              )}%`,
                            }}
                          />
                        </div>
                        <p className="text-[11px] text-[#2563EB] dark:text-blue-400 font-bold">
                          Open &amp; edit vault →
                        </p>
                      </div>
                    </SpotlightCard>

                    <SpotlightCard
                      maxTilt={5}
                      onClick={() => setActiveTab("account")}
                      className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-4 sm:p-5 shadow-xs cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Account &amp; Billing</span>
                          <span className="h-8 w-8 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
                            <Award className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white leading-none pt-1">
                          {hasPurchased ? "Pro Pass" : "Preview"}
                        </p>
                        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              hasPurchased ? "bg-emerald-500 w-full" : "bg-amber-400 w-1/3"
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium truncate">
                          {purchase?.expiresAt
                            ? `Valid till ${new Date(purchase.expiresAt).toLocaleDateString("en-IN")}`
                            : "Invoice, devices & profile"}
                        </p>
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* MAIN 12-COLUMN STUDIO BENTO */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* LEFT (8 COLS): 3D MASTERY RADAR & CONSISTENCY PULSE */}
                    <SpotlightCard
                      maxTilt={2}
                      className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7"
                    >
                      <div className="h-full flex flex-col justify-between gap-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
                          <div>
                            <h2 className="text-xl font-bold tracking-tight text-[#141B5E] dark:text-white">
                              3D Subject Mastery Telemetry
                            </h2>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Live visual balance across your 2026 Current Affairs syllabus
                            </p>
                          </div>

                          <div className="inline-flex items-center rounded-full bg-[#F2F3F7] dark:bg-white/10 p-1 text-[11px] font-bold">
                            <button
                              type="button"
                              onClick={() => setChartMode("radar")}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all cursor-pointer ${
                                chartMode === "radar"
                                  ? "bg-[#141B5E] dark:bg-[#2563EB] text-white shadow-xs"
                                  : "text-slate-500"
                              }`}
                            >
                              <Compass className="h-3 w-3" /> 3D Radar
                            </button>
                            <button
                              type="button"
                              onClick={() => setChartMode("bars")}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all cursor-pointer ${
                                chartMode === "bars"
                                  ? "bg-[#141B5E] dark:bg-[#2563EB] text-white shadow-xs"
                                  : "text-slate-500"
                              }`}
                            >
                              <BarChart2 className="h-3 w-3" /> Skill Bars
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                          {/* Left Telemetry Stats & 7-Day Rhythm */}
                          <div className="md:col-span-6 space-y-5">
                            <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-500">
                                  Weekly Study Rhythm
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] dark:text-[#C9F269]">
                                  <Flame className="h-3.5 w-3.5" /> Active Momentum
                                </span>
                              </div>
                              <div className="grid grid-cols-7 gap-1.5">
                                {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => {
                                  const lit = idx <= Math.max(2, completedCount % 7);
                                  return (
                                    <div
                                      key={`${day}-${idx}`}
                                      className={`h-9 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
                                        lit
                                          ? "bg-gradient-to-b from-[#2563EB] to-[#141B5E] text-white shadow-xs"
                                          : "bg-white dark:bg-white/5 text-slate-400 border border-black/[0.05] dark:border-white/10"
                                      }`}
                                    >
                                      <span>{day}</span>
                                      {lit && (
                                        <span className="h-1 w-1 rounded-full bg-[#C9F269] mt-0.5" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-2.5 text-xs sm:text-sm">
                              <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.06]">
                                <span className="text-slate-500">Average Watch Depth</span>
                                <span className="font-mono font-bold text-[#141B5E] dark:text-white">
                                  {avgWatchPct}%
                                </span>
                              </div>
                              <div className="flex items-center justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.06]">
                                <span className="text-slate-500">Slide Decks Paired</span>
                                <span className="font-mono font-bold text-[#141B5E] dark:text-white">
                                  {totalSlides} Slides
                                </span>
                              </div>
                              <div className="flex items-center justify-between py-1">
                                <span className="text-slate-500">Synced Revision Notes</span>
                                <span className="font-mono font-bold text-[#2563EB] dark:text-[#C9F269]">
                                  {savedNotesCount} Saved
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right 3D Cobalt Radar or Skill Bars */}
                          <div className="md:col-span-6 flex items-center justify-center">
                            {chartMode === "radar" ? (
                              <RadarMastery3D axes={radarAxes} />
                            ) : (
                              <div className="w-full space-y-3.5 px-2 animate-fade-slide-up">
                                {radarAxes.map((axis) => (
                                  <div key={axis.label} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-[#141B5E] dark:text-white">
                                        {axis.label}
                                      </span>
                                      <span className="font-mono font-bold text-[#2563EB]">
                                        {axis.value}%
                                      </span>
                                    </div>
                                    <div className="h-2.5 w-full rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#141B5E] via-[#2563EB] to-[#38BDF8] transition-all duration-500"
                                        style={{ width: `${axis.value}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>

                    {/* RIGHT (4 COLS): 4 JEWEL-TONED 3D TILT STUDY HUBS */}
                    <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] p-6 flex flex-col justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold tracking-tight text-[#141B5E] dark:text-white">
                          3D Study Hubs
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Launch any active-recall mode in 1 click
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5 flex-1">
                        <Link
                          href={resumePart ? `/course/${resumePart.id}` : "/course"}
                          className="block group"
                        >
                          <Tilt3DCard
                            maxTilt={11}
                            className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#141B5E] via-[#1E3A8A] to-[#2563EB] text-white shadow-[0_14px_28px_-10px_rgba(37,99,235,0.55)] cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                <PlayCircle className="h-4 w-4 text-[#C9F269]" />
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-white/60 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-tight">HD Video Class</p>
                              <p className="text-[11px] text-white/75 mt-0.5">
                                {totalParts} crisp sprints
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        <Link
                          href={resumePart ? `/course/${resumePart.id}` : "/course"}
                          className="block group"
                        >
                          <Tilt3DCard
                            maxTilt={11}
                            className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#065F46] via-[#059669] to-[#10B981] text-white shadow-[0_14px_28px_-10px_rgba(16,185,129,0.45)] cursor-pointer"
                          >
                            <div className="flex items-center justify-between">
                              <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                <BookOpen className="h-4 w-4 text-white" />
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-white/60 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-tight">Slide E-Books</p>
                              <p className="text-[11px] text-white/80 mt-0.5">
                                {totalSlides} visual slides
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        {hasPurchased ? (
                          <Link href="/word-rain" className="block group">
                            <Tilt3DCard
                              maxTilt={11}
                              className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#8B5CF6] text-white shadow-[0_14px_28px_-10px_rgba(109,40,217,0.45)] cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                  <Gamepad2 className="h-4 w-4 text-[#C9F269]" />
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-white/60 group-hover:translate-x-0.5 transition-transform" />
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Word Rain</p>
                                <p className="text-[11px] text-white/80 mt-0.5">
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
                              maxTilt={11}
                              className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#8B5CF6] text-white shadow-[0_14px_28px_-10px_rgba(109,40,217,0.45)]"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                  <Gamepad2 className="h-4 w-4 text-amber-300" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 text-[#141B5E] px-2 py-0.5 text-[9px] font-extrabold">
                                  <Lock className="h-2.5 w-2.5" /> PRO
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">Word Rain</p>
                                <p className="text-[11px] text-amber-200 mt-0.5">
                                  Premium only
                                </p>
                              </div>
                            </Tilt3DCard>
                          </button>
                        )}

                        {hasPurchased ? (
                          <Link href="/flashcards" className="block group">
                            <Tilt3DCard
                              maxTilt={11}
                              className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white shadow-md cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                  <Sparkles className="h-4 w-4 text-amber-300" />
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-white/60 group-hover:translate-x-0.5 transition-transform" />
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">3D Flashcards</p>
                                <p className="text-[11px] text-white/75 mt-0.5">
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
                              maxTilt={11}
                              className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155] text-white shadow-md"
                            >
                              <div className="flex items-center justify-between">
                                <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                                  <Sparkles className="h-4 w-4 text-amber-300" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 text-[#141B5E] px-2 py-0.5 text-[9px] font-extrabold">
                                  <Lock className="h-2.5 w-2.5" /> PRO
                                </span>
                              </div>
                              <div>
                                <p className="font-bold text-sm leading-tight">3D Flashcards</p>
                                <p className="text-[11px] text-amber-200 mt-0.5">
                                  Premium only
                                </p>
                              </div>
                            </Tilt3DCard>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* BOTTOM-LEFT (8 COLS): FILTERABLE COURSE LESSONS & PROGRESS BARS */}
                    <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold tracking-tight text-[#141B5E] dark:text-white">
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
                                  ? "bg-[#141B5E] dark:bg-[#2563EB] text-white"
                                  : "bg-[#F2F3F7] dark:bg-white/10 text-slate-500 dark:text-slate-300"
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
                            color: "text-[#2563EB] bg-blue-600/10",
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
                                className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-[#F8F9FC] dark:bg-white/[0.03] hover:border-[#2563EB] p-3 flex items-center gap-3 transition-all group"
                              >
                                <span
                                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${tool.color}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#141B5E] dark:text-white truncate">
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
                                  <p className="text-xs font-bold text-[#141B5E] dark:text-white truncate">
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
                          className="h-9 px-3 rounded-xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0B101B] text-xs font-bold text-[#141B5E] dark:text-white"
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
                          className="h-9 px-3 rounded-xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0B101B] text-xs font-bold text-[#141B5E] dark:text-white"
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
                            className="text-xs font-bold text-[#2563EB] hover:underline px-2 cursor-pointer"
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
                              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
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
                                className="rounded-2xl border border-black/[0.05] dark:border-white/[0.06] bg-[#F8F9FC] dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] hover:border-[#2563EB]/30 hover:shadow-sm p-3.5 sm:px-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-all"
                              >
                                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                  <div
                                    className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${grad} text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                                  >
                                    0{idx + 1}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className="font-bold text-sm text-[#141B5E] dark:text-white truncate">
                                        {pt.title}
                                      </p>
                                      {pt.isFreePreview && !hasPurchased && (
                                        <span className="rounded-full bg-[#C9F269] text-[#141B5E] px-2 py-0.5 text-[10px] font-bold shrink-0">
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
                                                  isDone ? "bg-emerald-500" : "bg-[#2563EB]"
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
                                        : "bg-white dark:bg-white/5 border-black/10 dark:border-white/10 text-slate-400 hover:text-[#2563EB]"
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
                                          : "bg-[#141B5E] dark:bg-[#2563EB] text-white hover:bg-[#2563EB] shadow-xs"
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
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            View Full {allParts.length}-Part Syllabus{" "}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* BOTTOM-RIGHT (4 COLS): DEDICATED COURSES & BENEFITS COLUMN */}
                    <SpotlightCard
                      maxTilt={4}
                      className={`lg:col-span-4 rounded-[28px] p-6 shadow-[0_14px_40px_-15px_rgba(15,23,42,0.08)] border ${
                        hasPurchased
                          ? "bg-gradient-to-b from-white via-amber-50/40 to-white dark:from-[#121A2B] dark:to-[#121A2B] border-amber-400/50"
                          : "bg-white dark:bg-[#121A2B] border-black/[0.05] dark:border-white/[0.08]"
                      }`}
                    >
                      <div className="h-full flex flex-col justify-between gap-5">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                  hasPurchased
                                    ? "bg-amber-300 text-[#141B5E]"
                                    : "bg-[#C9F269] text-[#141B5E]"
                                }`}
                              >
                                <Crown className="h-3 w-3" />
                                {hasPurchased ? "Your Premium Course" : "Courses & Benefits"}
                              </span>
                              <h2 className="text-lg font-bold tracking-tight text-[#141B5E] dark:text-white mt-1.5 leading-snug">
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
                                  <span className="font-mono font-bold text-[#2563EB]">
                                    {row.pct}%
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#141B5E] to-[#2563EB]"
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
                                className="h-10 rounded-2xl bg-[#141B5E] dark:bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#2563EB] transition-colors"
                              >
                                Open Course <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                              {purchase?.id ? (
                                <a
                                  href={`/api/invoice/${purchase.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="h-10 rounded-2xl bg-amber-300/30 hover:bg-amber-300 text-[#141B5E] dark:text-amber-200 dark:hover:text-[#141B5E] text-xs font-bold flex items-center justify-center gap-1 transition-all"
                                >
                                  <Download className="h-3.5 w-3.5" /> Invoice
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab("progress")}
                                  className="h-10 rounded-2xl bg-[#F2F3F7] dark:bg-white/10 text-xs font-bold text-[#141B5E] dark:text-white cursor-pointer"
                                >
                                  Star Ladder
                                </button>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCheckoutOpen(true)}
                              className="w-full h-11 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:from-[#141B5E] hover:to-[#2563EB] text-[#141B5E] hover:text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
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
                    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-amber-300/60 dark:border-amber-400/25 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <span className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-[#141B5E] flex items-center justify-center shrink-0 shadow-md">
                          <Lock className="h-6 w-6" />
                        </span>
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                            <Crown className="h-3 w-3" /> Premium Tools Locked
                          </span>
                          <h3 className="text-lg font-bold text-[#141B5E] dark:text-white">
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
                    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-7 space-y-4 shadow-sm">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-0.5 text-[11px] font-extrabold">
                          <Sparkles className="h-3 w-3" /> More Courses From InstantKA
                        </span>
                        <h3 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white mt-1.5">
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
                                <span className="text-[11px] font-mono font-bold text-[#2563EB]">
                                  {c.partsCount} Lessons
                                </span>
                                {c.owned ? (
                                  <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                                    Owned
                                  </span>
                                ) : (
                                  <span className="font-mono text-sm font-extrabold text-[#141B5E] dark:text-white">
                                    ₹{c.priceInr}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-bold text-base text-[#141B5E] dark:text-white">
                                {c.title}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {c.subtitle}
                              </p>
                            </div>

                            {c.owned ? (
                              <Link
                                href={`/course?courseId=${c.id}`}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#141B5E] text-white text-xs font-bold hover:bg-[#2563EB] transition-colors"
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
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-[#141B5E] hover:to-[#2563EB] text-[#141B5E] hover:text-white text-xs font-extrabold transition-all cursor-pointer"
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
                    maxTilt={3}
                    className="rounded-[28px] bg-gradient-to-r from-[#0F172A] via-[#141B5E] to-[#2563EB] p-6 sm:p-7 text-white shadow-xl border border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5 max-w-xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-0.5 text-[11px] font-bold">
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
                      <code className="rounded-2xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-mono text-[#C9F269] truncate max-w-full">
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#141B5E] px-4 py-2.5 text-xs font-bold hover:bg-[#C9F269] transition-colors cursor-pointer shrink-0"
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-4 py-2.5 text-xs font-bold hover:bg-white transition-colors shrink-0"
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
                    <h2 className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white mt-1.5">
                      My Courses &amp; Study Hub ({allCourses.length})
                    </h2>
                    <p className="text-sm text-slate-500">
                      Select any owned course to launch lessons, mock tests, flashcards, and drills — or buy a new course below.
                    </p>
                  </div>

                  {/* Selected Course Study Hub ("What do you want to do?") */}
                  {selectedCourse && selectedCourse.owned && (
                    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-emerald-500/25 p-6 space-y-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-white/10">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3 py-0.5 text-[11px] font-bold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Active Course Selected
                          </span>
                          <h3 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white mt-1.5">
                            {selectedCourse.title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Choose what you want to practice or study in this course:
                          </p>
                        </div>
                        <Link
                          href={`/course?courseId=${selectedCourse.id}`}
                          className="inline-flex items-center gap-2 rounded-full bg-[#141B5E] hover:bg-[#2563EB] text-white px-5 h-10 text-xs font-bold transition-colors"
                        >
                          <PlayCircle className="h-4 w-4" /> Open Video Lessons ({selectedCourse.partsCount})
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        <Link
                          href={`/course?courseId=${selectedCourse.id}`}
                          className="rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] p-4 hover:border-[#2563EB] transition-all flex items-start gap-3"
                        >
                          <span className="h-10 w-10 rounded-xl bg-blue-500/12 text-[#2563EB] flex items-center justify-center shrink-0">
                            <BookOpen className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#141B5E] dark:text-white">Lessons &amp; Slide E-Books</p>
                            <p className="text-xs text-slate-500 mt-0.5">Watch HD classes &amp; swipe slides</p>
                          </div>
                        </Link>
                        {practiceLinks.map((pl) => {
                          const Icon = pl.icon;
                          return (
                            <Link
                              key={pl.href}
                              href={pl.href}
                              className="rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F8FAFC] dark:bg-white/[0.03] p-4 hover:border-[#2563EB] transition-all flex items-start gap-3"
                            >
                              <span className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${pl.tone}`}>
                                <Icon className="h-5 w-5" />
                              </span>
                              <div>
                                <p className="text-sm font-bold text-[#141B5E] dark:text-white">{pl.label}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{pl.desc}</p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {allCourses.length === 0 ? (
                    <div className="rounded-3xl bg-white dark:bg-[#121A2B] border border-black/[0.06] p-8 text-center text-sm text-slate-500">
                      No published courses available yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {allCourses.map((c) => (
                        <div
                          key={c.id}
                          className={`rounded-[26px] border p-6 flex flex-col justify-between gap-5 shadow-sm bg-white dark:bg-[#121A2B] ${
                            selectedCourse?.id === c.id && c.owned
                              ? "border-2 border-[#2563EB]"
                              : "border-black/[0.07] dark:border-white/10"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-[#2563EB]/10 text-[#2563EB] px-2.5 py-0.5 text-[11px] font-bold">
                                {c.partsCount} Lessons
                              </span>
                              {c.owned ? (
                                <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
                                  Owned
                                </span>
                              ) : (
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-mono text-base font-extrabold text-[#141B5E] dark:text-white">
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
                            <h3 className="font-serif text-xl font-bold text-[#141B5E] dark:text-white">
                              {c.title}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {c.subtitle || "Crisp video lessons, slide e-books, MCQs & flashcards."}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Link
                              href={`/course?courseId=${c.id}`}
                              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl border border-black/10 dark:border-white/15 bg-[#F8F9FC] dark:bg-white/5 text-[#141B5E] dark:text-white text-xs font-bold hover:bg-slate-100 transition-colors"
                            >
                              View Syllabus <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                            {c.owned ? (
                              <button
                                type="button"
                                onClick={() => setSelectedHubCourseId(c.id)}
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#141B5E] text-white text-xs font-bold hover:bg-[#2563EB] transition-colors cursor-pointer"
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
                                className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-[#141B5E] hover:to-[#2563EB] text-[#141B5E] hover:text-white text-xs font-extrabold transition-all cursor-pointer"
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
                      <h2 className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white mt-1.5">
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
                        className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm overflow-hidden"
                      >
                        <div className="p-5 sm:px-7 bg-[#F8F9FB] dark:bg-white/[0.03] border-b border-black/[0.05] dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-[#141B5E] dark:text-white">
                              {ch.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {ch.parts.length} video sprints + paired mobile slide decks
                            </p>
                          </div>
                          <span className="rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-1 text-xs font-bold">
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
                                    <PlayCircle className="h-5 w-5 text-[#2563EB] shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="font-bold text-sm text-[#141B5E] dark:text-white">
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
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141B5E] dark:bg-[#2563EB] text-white px-4 py-1.5 text-xs font-bold hover:bg-[#2563EB] transition-colors"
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
                      <h2 className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white mt-1.5">
                        My Private Revision Notes
                      </h2>
                      <p className="text-sm text-slate-500">
                        Every note syncs privately to your account across phone and laptop.
                      </p>
                    </div>

                    <div className="inline-flex rounded-full bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setNotesOnlySaved(false)}
                        className={`rounded-full px-3.5 py-1.5 transition-all cursor-pointer ${
                          !notesOnlySaved
                            ? "bg-[#141B5E] dark:bg-[#2563EB] text-white"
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
                            ? "bg-[#141B5E] dark:bg-[#2563EB] text-white"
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
                            maxTilt={3}
                            className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-5 shadow-sm"
                          >
                            <div className="h-full flex flex-col justify-between gap-3">
                              <div className="space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                  <Link
                                    href={`/course/${pt.id}`}
                                    className="font-bold text-sm text-[#141B5E] dark:text-white hover:text-[#2563EB]"
                                  >
                                    {pt.title}
                                  </Link>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${
                                      existing
                                        ? "bg-[#C9F269] text-[#141B5E]"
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
                                          className="rounded-full bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-300 px-2.5 py-0.5 text-[10px] font-bold hover:bg-[#2563EB] hover:text-white transition-colors cursor-pointer"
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
                                      className="w-full rounded-2xl border border-black/10 dark:border-white/10 bg-[#F6F7FA] dark:bg-[#0B101B] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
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
                                    className="rounded-full bg-[#F2F3F7] dark:bg-white/10 hover:bg-[#141B5E] hover:text-white px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer"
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

              {/* TAB 4: ASK A DOUBT (PREMIUM MENTOR SUPPORT) */}
              {activeTab === "doubts" && (
                <div className="animate-fade-slide-up">
                  <StudentDoubtsPanel
                    hasPurchased={hasPurchased}
                    priceInr={course.priceInr}
                    lessonTitles={allParts.map((p) => p.title)}
                    onUnlockClick={() => setCheckoutOpen(true)}
                  />
                </div>
              )}

              {/* TAB 5: STAR LADDER, WEEKLY REPORT CARD & MASTERY MILESTONES */}
              {activeTab === "progress" && (
                <div className="space-y-6 animate-fade-slide-up">
                  {/* #27 SHAREABLE WEEKLY PROGRESS REPORT CARD */}
                  <WeeklyReportCard
                    studentName={displayName}
                    hasPurchased={hasPurchased}
                    completedCount={completedCount}
                    totalParts={totalParts}
                    progressPct={progressPct}
                    savedNotesCount={savedNotesCount}
                    watchLaterCount={watchLaterIds.length}
                    referralCode={profile?.referralCode || "IKA-2026"}
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7">
                      <StarLadder
                        completedCount={Math.max(1, completedCount)}
                        totalCount={Math.max(1, totalParts)}
                      />
                    </div>

                    {/* 3D Completion Milestone Card */}
                    <Tilt3DCard
                      maxTilt={5}
                      className="lg:col-span-5 rounded-[28px] bg-gradient-to-br from-[#141B5E] via-[#1B2B7C] to-[#2563EB] text-white p-6 sm:p-7 shadow-xl border border-white/15 flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-0.5 text-[11px] font-bold">
                          <Trophy className="h-3.5 w-3.5" /> 2026 Mastery Milestone
                        </span>
                        <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                          {progressPct === 100
                            ? "2026 Year-End Scholar Unlocked!"
                            : `${100 - progressPct}% Away From Full 2026 Mastery`}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                          Complete every video sprint and paired Slide E-Book to reach 100% Exam-Ready status across all 2026 Current Affairs modules.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-mono text-[#C9F269]">
                          <span>
                            {completedCount} / {totalParts} Sprints Completed
                          </span>
                          <span>{progressPct}%</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C9F269] transition-all duration-700"
                            style={{ width: `${Math.max(6, progressPct)}%` }}
                          />
                        </div>
                      </div>
                    </Tilt3DCard>
                  </div>

                  <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-5 shadow-sm">
                    <h3 className="text-xl font-bold text-[#141B5E] dark:text-white">
                      Chapter-by-Chapter Breakdown
                    </h3>
                    <div className="space-y-4">
                      {course.chapters.map((ch) => {
                        const done = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                        const pct =
                          ch.parts.length > 0 ? Math.round((done / ch.parts.length) * 100) : 0;
                        return (
                          <div key={ch.id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-bold text-[#141B5E] dark:text-white">
                                {ch.title}
                              </span>
                              <span className="font-mono text-xs font-bold text-[#2563EB]">
                                {done}/{ch.parts.length} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#141B5E] via-[#2563EB] to-[#38BDF8] transition-all"
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
          <div className="w-full max-w-md rounded-[30px] bg-white dark:bg-[#121A2B] border border-black/10 dark:border-white/15 shadow-2xl p-6 space-y-5 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#141B5E] via-[#2563EB] to-[#38BDF8] text-white font-bold text-xs flex items-center justify-center shadow-[0_8px_24px_rgba(37,99,235,0.45)]">
                  AI
                </span>
                <div>
                  <h3 className="font-bold text-base text-[#141B5E] dark:text-white">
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
                      ? "bg-[#141B5E] dark:bg-[#2563EB] text-white"
                      : "bg-[#F2F3F7] dark:bg-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Dynamic Copilot Answer Card */}
            <div
              key={copilotPrompt}
              className="rounded-2xl bg-gradient-to-br from-[#141B5E] via-[#1B2B7C] to-[#2563EB] p-5 text-white space-y-3 animate-fade-slide-up"
            >
              {copilotPrompt === "next" && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#C9F269]">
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
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-4 py-1.5 text-xs font-bold hover:bg-white transition-colors"
                    >
                      Open Lesson Now <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </>
              )}

              {copilotPrompt === "sprint" && (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#C9F269]">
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
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#C9F269]">
                    <Flame className="h-3.5 w-3.5" /> High-Yield Exam Hook
                  </div>
                  <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                    <strong>Article 324 (ECI) vs Article 148 (CAG):</strong> Both hold a tenure of{" "}
                    <span className="text-[#C9F269] font-bold">6 years or up to age 65</span>{" "}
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
                className="w-full flex items-center justify-between rounded-2xl bg-[#F2F3F7] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-bold cursor-pointer transition-colors"
              >
                <span>Open my {savedNotesCount} saved revision notes</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
              </button>
              {hasPurchased ? (
                <Link
                  href="/word-rain"
                  onClick={() => setAiOpen(false)}
                  className="w-full flex items-center justify-between rounded-2xl bg-[#F2F3F7] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-bold transition-colors"
                >
                  <span>Play 60s Word Rain recall arcade</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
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
