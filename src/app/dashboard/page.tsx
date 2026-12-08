"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  MoreVertical,
  ExternalLink,
  Trash2,
  BarChart2,
  Compass,
  Award,
  Share2,
  Copy,
  Check,
  Megaphone,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StarLadder } from "@/components/ui/StarLadder";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { RadarMastery3D, type RadarAxis } from "@/components/dashboard/RadarMastery3D";
import { DailyCheckInWidget } from "@/components/dashboard/DailyCheckInWidget";
import { CramSheetWidget } from "@/components/dashboard/CramSheetWidget";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

type DashboardTab = "overview" | "curriculum" | "notes" | "progress" | "account";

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
  "from-blue-600 via-indigo-500 to-cyan-400",
  "from-emerald-600 via-teal-500 to-lime-400",
  "from-orange-500 via-rose-500 to-amber-400",
  "from-violet-600 via-purple-500 to-fuchsia-400",
  "from-sky-600 via-blue-500 to-indigo-400",
  "from-slate-800 via-blue-700 to-cyan-500",
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [chartMode, setChartMode] = useState<"radar" | "bars">("radar");
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchase, setPurchase] = useState<PurchaseInfo | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressEntry>>({});
  const [notesMap, setNotesMap] = useState<Record<string, { noteText: string; updatedAt: string }>>({});
  const [profile, setProfile] = useState<UserProfileInfo | null>(null);
  const [announcement, setAnnouncement] = useState<AnnouncementBanner | null>(null);
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [refCopied, setRefCopied] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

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

  // Note editing state
  const [editingPartId, setEditingPartId] = useState("");
  const [draftNote, setDraftNote] = useState("");
  const [noteStatus, setNoteStatus] = useState("");
  const [dpdpMsg, setDpdpMsg] = useState("");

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
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const allParts = useMemo(
    () => (course ? course.chapters.flatMap((c) => c.parts) : []),
    [course]
  );

  const completedCount = allParts.filter((p) => progressMap[p.id]?.completed).length;
  const totalParts = allParts.length;
  const progressPct = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;
  const resumePart = allParts.find((p) => !progressMap[p.id]?.completed) ?? allParts[0] ?? null;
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
        const pct = prog?.completed ? 100 : Math.max(18, prog?.watchedPercent || 18);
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
        ? Math.max(20, prog.watchedPercent)
        : Math.max(20, progressPct);
      return {
        label,
        value: pct,
        detail: pt ? pt.title : `${progressPct}% overall`,
      };
    });
  }, [allParts, progressMap, progressPct]);

  const filteredParts = useMemo(() => {
    if (!searchQuery.trim()) return allParts;
    const q = searchQuery.toLowerCase();
    return allParts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (notesMap[p.id]?.noteText || "").toLowerCase().includes(q)
    );
  }, [allParts, notesMap, searchQuery]);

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
      setNoteStatus("Saved to your account!");
      setTimeout(() => setNoteStatus(""), 2200);
    } else {
      setNoteStatus("Please sign in to save notes.");
    }
  };

  const handleDpdpExport = async () => {
    setDpdpMsg("Preparing your data export...");
    const res = await fetch("/api/account/dpdp");
    if (!res.ok) {
      setDpdpMsg("Could not export data. Please sign in first.");
      return;
    }
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_my_data.json";
    a.click();
    URL.revokeObjectURL(url);
    setDpdpMsg("Data export downloaded.");
  };

  const railItems: {
    id: DashboardTab;
    label: string;
    short: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Overview", short: "Home", icon: LayoutGrid },
    { id: "curriculum", label: "Course Lessons", short: "Lessons", icon: BookOpen },
    { id: "notes", label: "Revision Notes", short: "Notes", icon: FileText },
    { id: "progress", label: "Star Ladder", short: "Progress", icon: Trophy },
    { id: "account", label: "Account & Invoice", short: "Account", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* Slim Architectural Icon Rail with Clear Micro-Labels (Desktop) */}
      <aside className="hidden md:flex md:w-[88px] flex-col items-center justify-between py-5 bg-[#F2F3F7] dark:bg-[#0B101B] border-r border-black/[0.06] dark:border-white/[0.06] sticky top-0 h-screen shrink-0 z-30">
        {/* Top-Left Corner: Brand Mark + Status */}
        <Link
          href="/"
          title={`${brandConfig.name} — Back to Home`}
          className="flex flex-col items-center gap-1 group"
        >
          <BrandLogo
            variant="icon"
            className="h-11 w-11 rounded-2xl shadow-sm group-hover:scale-105 transition-transform"
          />
          <span className="text-[10px] font-bold tracking-tight text-slate-500 dark:text-slate-400">
            {brandConfig.name}
          </span>
        </Link>

        {/* Center Navigation Icons with Easy-to-Understand Labels */}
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
                className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
              >
                <span
                  className={`h-10 w-10 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? "bg-[#181A1F] dark:bg-blue-600 text-white shadow-[0_8px_20px_-4px_rgba(24,26,31,0.45)] scale-105"
                      : "text-slate-500 dark:text-slate-400 bg-transparent group-hover:bg-white dark:group-hover:bg-white/10 group-hover:text-[#181A1F] dark:group-hover:text-white"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span
                  className={`text-[10px] font-semibold transition-colors ${
                    active
                      ? "text-[#181A1F] dark:text-white"
                      : "text-slate-500 dark:text-slate-400 group-hover:text-[#181A1F] dark:group-hover:text-white"
                  }`}
                >
                  {item.short}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom-Left Corner: Glowing 3D Cobalt AI Orb + Label */}
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          title="Open InstantKA Study Copilot"
          className="flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none"
        >
          <span className="relative h-12 w-12 rounded-full flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-600 via-sky-400 to-cyan-300 blur-md opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"
            />
            <span className="relative h-11 w-11 rounded-full bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA] text-white font-bold text-xs tracking-wider shadow-[inset_0_2px_6px_rgba(255,255,255,0.55),0_8px_20px_rgba(37,99,235,0.45)] flex items-center justify-center group-hover:scale-105 transition-transform">
              AI
            </span>
          </span>
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">Copilot</span>
        </button>
      </aside>

      {/* Main Bento Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Easy-to-Understand Corner Controls */}
        <header className="sticky top-0 z-20 bg-[#F2F3F7]/90 dark:bg-[#0B101B]/90 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-4 max-w-[1440px] mx-auto w-full">
            {/* Search Bar */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <Link href="/" className="md:hidden shrink-0">
                <BrandLogo variant="icon" className="h-9 w-9 rounded-xl" />
              </Link>
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lessons, chapters, or notes..."
                  className="w-full h-10 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 text-sm text-[#181A1F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-xs"
                />
              </div>
            </div>

            {/* Top-Right Corner Controls */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Live Access Badge */}
              <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs">
                <span
                  className={`h-2 w-2 rounded-full ${
                    hasPurchased ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                  }`}
                />
                {hasPurchased ? "Full Access" : "Free Preview"}
              </span>

              {/* Quick Resume Pill */}
              {resumePart && (
                <Link
                  href={`/course/${resumePart.id}`}
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#181A1F] dark:bg-blue-600 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-blue-600 transition-colors shadow-xs"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Continue Lesson
                </Link>
              )}

              {/* Light / Dark Mode Switcher */}
              <ThemeToggle />

              {/* Copilot Notification Bell */}
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                title="Study Copilot & Next Step"
                className="relative h-9 w-9 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors cursor-pointer shadow-xs"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-blue-500" />
              </button>

              {/* Profile Chip */}
              {user || profile ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("account")}
                    className="hidden sm:inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 hover:border-blue-500/40 transition-all cursor-pointer shadow-xs"
                  >
                    <span className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {displayInitials}
                    </span>
                    <span className="text-xs font-semibold text-[#181A1F] dark:text-white">
                      {displayFirstName}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      window.location.assign("/login");
                    }}
                    title="Sign Out"
                    className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer shadow-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="teal" size="sm">Sign In</Button>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Tab Bar */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-3">
            {railItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-[#181A1F] text-white shadow-sm"
                      : "bg-white dark:bg-[#151E32] text-slate-600 dark:text-slate-300 border border-black/[0.05]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.short}
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
              <div className="lg:col-span-8 h-80 rounded-[28px] bg-white/70 dark:bg-white/5" />
              <div className="lg:col-span-4 h-80 rounded-[28px] bg-white/70 dark:bg-white/5" />
              <div className="lg:col-span-8 h-72 rounded-[28px] bg-white/70 dark:bg-white/5" />
              <div className="lg:col-span-4 h-72 rounded-[28px] bg-white/70 dark:bg-white/5" />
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
              {/* #12 LIVE ADMIN ANNOUNCEMENT BANNER */}
              {announcement && !dismissedBanner && (
                <div className="rounded-[24px] bg-gradient-to-r from-[#141B5E] via-[#1D2944] to-[#2563EB] p-4 sm:px-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="h-9 w-9 rounded-xl bg-[#C9F269] text-[#141B5E] flex items-center justify-center shrink-0 mt-0.5">
                      <Megaphone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm">{announcement.title}</p>
                      <p className="text-xs text-white/85 leading-relaxed">{announcement.message}</p>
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

              {/* TAB 1: BENTO OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Top Quick Summary Strip (Easy to Scan) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab("progress")}
                      className="text-left rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Course Progress</span>
                        <Trophy className="h-4 w-4 text-blue-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1.5 text-[#181A1F] dark:text-white">
                        {progressPct}%
                      </p>
                      <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                        {completedCount} of {totalParts} lessons done
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("curriculum")}
                      className="text-left rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Total Study Time</span>
                        <Clock className="h-4 w-4 text-indigo-500" />
                      </div>
                      <p className="text-2xl font-bold mt-1.5 text-[#181A1F] dark:text-white">
                        {totalMinutes} min
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {totalSlides} slide e-book pages
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("notes")}
                      className="text-left rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>My Revision Notes</span>
                        <FileText className="h-4 w-4 text-amber-500" />
                      </div>
                      <p className="text-2xl font-bold mt-1.5 text-[#181A1F] dark:text-white">
                        {savedNotesCount}
                      </p>
                      <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
                        Open &amp; edit notes →
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("account")}
                      className="text-left rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Enrollment Plan</span>
                        <Award className="h-4 w-4 text-emerald-500" />
                      </div>
                      <p className="text-xl font-bold mt-1.5 text-[#181A1F] dark:text-white">
                        {hasPurchased ? "Full Access" : "Free Preview"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {purchase?.expiresAt
                          ? `Valid till ${new Date(purchase.expiresAt).toLocaleDateString("en-IN")}`
                          : "View invoice & profile"}
                      </p>
                    </button>
                  </div>

                  {/* Main 12-Column Bento Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* TOP-LEFT (8 COLS): LEARNING PROGRESS OVERVIEW + 3D COBALT RADAR */}
                    <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 flex flex-col justify-between gap-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
                        <div>
                          <h1 className="text-xl sm:text-[22px] font-semibold tracking-tight text-[#181A1F] dark:text-white">
                            Learning Progress Overview
                          </h1>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Welcome back, {displayName} • 2026 Current Affairs Year-End Course
                          </p>
                        </div>

                        {/* Interactive Chart View Toggle */}
                        <div className="inline-flex items-center rounded-full bg-[#F2F3F7] dark:bg-white/10 p-1 text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setChartMode("radar")}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-all cursor-pointer ${
                              chartMode === "radar"
                                ? "bg-white dark:bg-[#181A1F] text-[#181A1F] dark:text-white shadow-xs"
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
                                ? "bg-white dark:bg-[#181A1F] text-[#181A1F] dark:text-white shadow-xs"
                                : "text-slate-500"
                            }`}
                          >
                            <BarChart2 className="h-3 w-3" /> Bars
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Left Metrics Column */}
                        <div className="md:col-span-6 space-y-6">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-slate-400">Overall Progress</span>
                              <span className="rounded-full bg-[#C9F269] text-[#181A1F] px-2.5 py-0.5 text-[11px] font-bold">
                                {completedCount}/{totalParts} Done
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-4xl sm:text-[42px] font-bold tracking-tight text-[#181A1F] dark:text-white">
                                {progressPct}%
                              </span>
                              <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                                Completed
                              </span>
                            </div>
                          </div>

                          <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500 dark:text-slate-400">Avg Lesson Watch Rate</span>
                              <div className="flex items-center gap-4">
                                <span className="h-3.5 w-px bg-black/10 dark:bg-white/10" />
                                <span className="font-semibold text-[#181A1F] dark:text-white w-14 text-right">
                                  {avgWatchPct}%
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500 dark:text-slate-400">E-Book Slides Ready</span>
                              <div className="flex items-center gap-4">
                                <span className="h-3.5 w-px bg-black/10 dark:bg-white/10" />
                                <span className="font-semibold text-[#181A1F] dark:text-white w-14 text-right">
                                  {totalSlides}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500 dark:text-slate-400">Total Course Runtime</span>
                              <div className="flex items-center gap-4">
                                <span className="h-3.5 w-px bg-black/10 dark:bg-white/10" />
                                <span className="font-semibold text-[#181A1F] dark:text-white w-14 text-right">
                                  {totalMinutes} m
                                </span>
                              </div>
                            </div>
                          </div>

                          {resumePart ? (
                            <Link
                              href={`/course/${resumePart.id}`}
                              className="flex items-center gap-3 rounded-2xl bg-[#ECEEF3] dark:bg-white/10 hover:bg-[#E2E6EE] dark:hover:bg-white/15 p-2.5 pr-4 transition-colors group"
                            >
                              <span className="h-8 w-8 rounded-xl bg-[#181A1F] dark:bg-blue-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <CheckCircle2 className="h-4 w-4" />
                              </span>
                              <span className="text-xs font-semibold text-[#181A1F] dark:text-white truncate flex-1">
                                {progressPct === 100
                                  ? "100% of your 2026 course goal reached!"
                                  : `Resume: ${resumePart.title}`}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                            </Link>
                          ) : null}
                        </div>

                        {/* Right Dynamic Visualization (3D Radar or Bars) */}
                        <div className="md:col-span-6 flex items-center justify-center">
                          {chartMode === "radar" ? (
                            <RadarMastery3D axes={radarAxes} />
                          ) : (
                            <div className="w-full space-y-3.5 px-2">
                              {radarAxes.map((axis) => (
                                <div key={axis.label} className="space-y-1">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-[#181A1F] dark:text-white">
                                      {axis.label}
                                    </span>
                                    <span className="font-mono font-bold text-blue-600">
                                      {axis.value}%
                                    </span>
                                  </div>
                                  <div className="h-2.5 w-full rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#38BDF8] transition-all duration-500"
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

                    {/* TOP-RIGHT (4 COLS): 3D STUDY HUBS */}
                    <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                            Study Hubs
                          </h2>
                          <p className="text-[11px] text-slate-400">Jump into any learning mode</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("curriculum")}
                          className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                          aria-label="Open all lessons"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5 flex-1">
                        <Link href={resumePart ? `/course/${resumePart.id}` : "/course"} className="block">
                          <Tilt3DCard
                            maxTilt={11}
                            className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#2E5E2E] via-[#4C8C38] to-[#1D3B24] text-white shadow-md cursor-pointer"
                          >
                            <div className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                              <PlayCircle className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm leading-tight">Video Class</p>
                              <p className="text-[11px] text-white/80 mt-0.5">
                                {totalParts} crisp parts
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        <Link href={resumePart ? `/course/${resumePart.id}` : "/course"} className="block">
                          <Tilt3DCard
                            maxTilt={11}
                            className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#2B6E7D] via-[#5399A8] to-[#1D4B5A] text-white shadow-md cursor-pointer"
                          >
                            <div className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                              <BookOpen className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm leading-tight">Slide E-Book</p>
                              <p className="text-[11px] text-white/80 mt-0.5">
                                {totalSlides} visual slides
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        <Link href="/word-rain" className="block">
                          <Tilt3DCard
                            maxTilt={11}
                            className="h-36 sm:h-40 rounded-[22px] p-4 flex flex-col justify-between bg-gradient-to-br from-[#1D4ED8] via-[#3B82F6] to-[#B49B2A] text-white shadow-md cursor-pointer"
                          >
                            <div className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                              <Gamepad2 className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm leading-tight">Word Rain</p>
                              <p className="text-[11px] text-white/80 mt-0.5">
                                60s revision game
                              </p>
                            </div>
                          </Tilt3DCard>
                        </Link>

                        <button
                          type="button"
                          onClick={() => setActiveTab("curriculum")}
                          className="h-36 sm:h-40 rounded-[22px] bg-[#E8EAEE] dark:bg-white/10 hover:bg-[#DFE2E8] dark:hover:bg-white/15 flex flex-col items-center justify-center gap-1.5 text-sm font-semibold text-[#181A1F] dark:text-white transition-colors cursor-pointer"
                        >
                          <span>See all lessons</span>
                          <ArrowRight className="h-4 w-4 text-slate-500" />
                        </button>
                      </div>
                    </div>

                    {/* BOTTOM-LEFT (8 COLS): COURSE LESSONS & ACTIVITY */}
                    <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                            {searchQuery.trim()
                              ? `Matching Lessons (${filteredParts.length})`
                              : "Course Lessons & Activity"}
                          </h2>
                          <p className="text-[11px] text-slate-400">
                            Click Watch to open video + paired slide e-book
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("curriculum")}
                          className="text-xs font-semibold text-slate-500 hover:text-[#181A1F] dark:hover:text-white transition-colors cursor-pointer"
                        >
                          See all
                        </button>
                      </div>

                      <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {filteredParts.length === 0 ? (
                          <p className="py-8 text-center text-sm text-slate-400">
                            No lessons match &quot;{searchQuery}&quot;.
                          </p>
                        ) : (
                          filteredParts.slice(0, 5).map((pt, idx) => {
                            const prog = progressMap[pt.id];
                            const isDone = Boolean(prog?.completed);
                            const isLocked = !pt.isFreePreview && !hasPurchased;
                            const pct = isDone ? 100 : prog?.watchedPercent || 0;
                            const grad = THUMB_GRADIENTS[idx % THUMB_GRADIENTS.length];

                            return (
                              <div
                                key={pt.id}
                                className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-[#F7F8FA] dark:hover:bg-white/[0.03] -mx-3 px-3 rounded-2xl transition-colors"
                              >
                                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                  <div
                                    className={`h-10 w-10 rounded-full bg-gradient-to-br ${grad} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm`}
                                  >
                                    P{idx + 1}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-sm text-[#181A1F] dark:text-white truncate">
                                      {pt.title}
                                    </p>
                                    <p className="text-[11px] text-slate-400 sm:hidden">
                                      {Math.round(pt.durationSeconds / 60)} min • {pt.ebookPagesCount} slides
                                    </p>
                                  </div>
                                </div>

                                <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium w-28 shrink-0">
                                  {isLocked ? (
                                    <span className="inline-flex items-center gap-1 text-slate-400">
                                      <Lock className="h-3.5 w-3.5" /> Locked
                                    </span>
                                  ) : isDone ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                      <PlayCircle className="h-3.5 w-3.5" /> Ready
                                    </span>
                                  )}
                                </div>

                                <div className="hidden md:block text-xs font-semibold text-slate-600 dark:text-slate-300 w-16 text-right shrink-0">
                                  {pct}/100
                                </div>

                                <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 w-20 shrink-0">
                                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                                  {Math.round(pt.durationSeconds / 60)} min
                                </div>

                                <div className="shrink-0">
                                  {isLocked ? (
                                    <button
                                      type="button"
                                      onClick={() => setCheckoutOpen(true)}
                                      className="inline-flex items-center rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-semibold cursor-pointer transition-colors"
                                    >
                                      Unlock
                                    </button>
                                  ) : (
                                    <Link
                                      href={`/course/${pt.id}`}
                                      className="inline-flex items-center rounded-full bg-[#181A1F] dark:bg-blue-600 hover:bg-blue-600 text-white px-3.5 py-1.5 text-xs font-semibold transition-colors"
                                    >
                                      {isDone ? "Rewatch" : "Watch"}
                                    </Link>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* BOTTOM-RIGHT CORNER (4 COLS): CHAPTER MASTERY + QUICK ACTIONS */}
                    <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                              Chapter Mastery
                            </h2>
                            <p className="text-[11px] text-slate-400">Your live completion by module</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("progress")}
                            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                            aria-label="View progress report"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="space-y-3.5">
                          {masteryRows.map((row) => (
                            <div key={row.id} className="flex items-center gap-3">
                              <div
                                className={`h-8 w-8 rounded-full bg-gradient-to-br ${row.grad} text-white text-[11px] font-bold flex items-center justify-center shrink-0`}
                              >
                                {row.initials}
                              </div>
                              <span className="text-xs font-medium text-[#181A1F] dark:text-slate-200 truncate w-24 sm:w-28 shrink-0">
                                {row.name}
                              </span>
                              <div className="flex-1 h-2 rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] transition-all duration-500"
                                  style={{ width: `${Math.max(row.pct > 0 ? 10 : 4, row.pct)}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-9 text-right shrink-0">
                                {row.pct}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-black/[0.05] dark:border-white/[0.07]">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>
                            <strong className="text-[#181A1F] dark:text-white">{completedCount}</strong> lessons done
                          </span>
                          <span className="h-3.5 w-px bg-black/10 dark:bg-white/10" />
                          <span>{savedNotesCount} notes saved</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab("progress")}
                            className="h-10 rounded-2xl bg-[#E8EAEE] dark:bg-white/10 hover:bg-[#181A1F] hover:text-white dark:hover:bg-blue-600 text-xs font-semibold text-[#181A1F] dark:text-white transition-all cursor-pointer"
                          >
                            Star Ladder
                          </button>
                          {purchase?.id ? (
                            <a
                              href={`/api/invoice/${purchase.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-10 rounded-2xl bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all"
                            >
                              <Download className="h-3.5 w-3.5" /> Invoice
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCheckoutOpen(true)}
                              className="h-10 rounded-2xl bg-[#181A1F] dark:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer"
                            >
                              Unlock ₹{course.priceInr}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* #9 DAILY 5-MCQ CHECK-IN + #10 EXAM-EVE CRAM SHEET */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7">
                      <DailyCheckInWidget userId={profile?.id || user?.id || "guest"} />
                    </div>
                    <div className="lg:col-span-5">
                      <CramSheetWidget userId={profile?.id || user?.id || "guest"} />
                    </div>
                  </div>

                  {/* #7 VIRAL STUDENT REFERRAL CARD */}
                  <div className="rounded-[28px] bg-gradient-to-r from-[#141B5E] via-[#1B2A7A] to-[#2563EB] p-6 sm:p-7 text-white shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                    <div className="space-y-1.5 max-w-xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-0.5 text-[11px] font-bold">
                        <Share2 className="h-3 w-3" /> Share With Your Study Group
                      </span>
                      <h3 className="text-xl font-bold">
                        Invite Friends to InstantKA ({profile?.referredCount || 0} Joined via Your Link)
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80">
                        Share your personal referral link in WhatsApp or Telegram exam groups so friends can revise 2026 Current Affairs fast.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                      <code className="rounded-2xl bg-white/12 border border-white/20 px-4 py-2.5 text-xs font-mono text-white truncate max-w-full">
                        {`${brandConfig.domain}/?ref=${profile?.referralCode || "IKA-2026"}`}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          const link = `${brandConfig.domain}/?ref=${profile?.referralCode || "IKA-2026"}`;
                          navigator.clipboard?.writeText(link).catch(() => {});
                          setRefCopied(true);
                          setTimeout(() => setRefCopied(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#141B5E] px-4 py-2.5 text-xs font-bold hover:bg-[#C9F269] transition-colors cursor-pointer shrink-0"
                      >
                        {refCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {refCopied ? "Copied!" : "Copy Link"}
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `I am revising 2026 Current Affairs on InstantKA with crisp 15-min video lessons + Slide E-Books! Check it out here: ${brandConfig.domain}/?ref=${profile?.referralCode || "IKA-2026"}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-4 py-2.5 text-xs font-bold hover:opacity-95 transition-opacity shrink-0"
                      >
                        Share on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: FULL CURRICULUM */}
              {activeTab === "curriculum" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-bold text-[#181A1F] dark:text-white">{course.title}</h2>
                      <p className="text-sm text-slate-500">
                        {completedCount} of {totalParts} lessons completed • {totalMinutes} minutes total
                      </p>
                    </div>
                    <Link href="/course">
                      <Button variant="outline" size="sm">
                        Open Full Player <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>

                  {course.chapters.map((ch) => {
                    const chDone = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                    return (
                      <div
                        key={ch.id}
                        className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-sm overflow-hidden"
                      >
                        <div className="p-5 sm:px-7 bg-[#F8F9FB] dark:bg-white/[0.03] border-b border-black/[0.05] dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-[#181A1F] dark:text-white">{ch.title}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {ch.parts.length} video lessons + slide e-book
                            </p>
                          </div>
                          <span className="rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-1 text-xs font-bold">
                            {chDone} / {ch.parts.length} Done
                          </span>
                        </div>

                        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                          {ch.parts.map((pt, idx) => {
                            const prog = progressMap[pt.id];
                            const isDone = Boolean(prog?.completed);
                            const prevPart = idx > 0 ? ch.parts[idx - 1] : null;
                            const lockedByAccess = !pt.isFreePreview && !hasPurchased;
                            const lockedByOrder =
                              course.sequentialUnlock && prevPart && !progressMap[prevPart.id]?.completed;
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
                                    <PlayCircle className="h-5 w-5 text-blue-600 shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="font-semibold text-sm text-[#181A1F] dark:text-white">
                                        {pt.title}
                                      </p>
                                      {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {Math.round(pt.durationSeconds / 60)} mins • {pt.ebookPagesCount} Slides
                                    </p>
                                  </div>
                                </div>

                                {isLocked ? (
                                  <button
                                    type="button"
                                    onClick={() => setCheckoutOpen(true)}
                                    className="cursor-pointer"
                                  >
                                    <Badge variant="amber">Unlock Course</Badge>
                                  </button>
                                ) : (
                                  <Link
                                    href={`/course/${pt.id}`}
                                    className="inline-flex items-center rounded-full bg-[#181A1F] dark:bg-blue-600 text-white px-4 py-1.5 text-xs font-semibold hover:bg-blue-600 transition-colors"
                                  >
                                    {isDone ? "Rewatch" : "Start Lesson"}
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

              {/* TAB 3: REVISION NOTES */}
              {activeTab === "notes" && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-[#181A1F] dark:text-white">
                      My Private Revision Notes
                    </h2>
                    <p className="text-sm text-slate-500">
                      Every note syncs privately to your Supabase account.
                    </p>
                  </div>

                  {noteStatus && (
                    <div className="rounded-2xl bg-blue-500/10 border border-blue-500/25 px-4 py-3 text-xs font-semibold text-blue-700 dark:text-blue-300">
                      {noteStatus}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredParts.map((pt) => {
                      const existing = notesMap[pt.id];
                      const isEditing = editingPartId === pt.id;
                      return (
                        <div
                          key={pt.id}
                          className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.07] p-5 flex flex-col justify-between gap-3 shadow-sm"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/course/${pt.id}`}
                                className="font-semibold text-sm text-[#181A1F] dark:text-white hover:text-blue-600"
                              >
                                {pt.title}
                              </Link>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  existing
                                    ? "bg-[#C9F269] text-[#181A1F]"
                                    : "bg-slate-100 dark:bg-white/10 text-slate-500"
                                }`}
                              >
                                {existing ? "Saved" : "Empty"}
                              </span>
                            </div>

                            {isEditing ? (
                              <div className="space-y-2.5">
                                <textarea
                                  rows={4}
                                  value={draftNote}
                                  onChange={(e) => setDraftNote(e.target.value)}
                                  placeholder="Write key dates, names, or memory hooks..."
                                  className="w-full rounded-2xl border border-black/10 dark:border-white/10 bg-[#F6F7FA] dark:bg-white/5 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                />
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="teal"
                                    size="sm"
                                    onClick={async () => {
                                      await saveNote(pt.id);
                                      setEditingPartId("");
                                    }}
                                  >
                                    <Save className="h-3.5 w-3.5" /> Save Note
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => setEditingPartId("")}>
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap leading-relaxed min-h-[48px]">
                                {existing?.noteText || "No revision note written for this lesson yet."}
                              </p>
                            )}
                          </div>

                          {!isEditing && (
                            <div className="flex items-center justify-between pt-3 border-t border-black/[0.05] dark:border-white/[0.07]">
                              <span className="text-[11px] text-slate-400">
                                {existing?.updatedAt
                                  ? `Updated ${new Date(existing.updatedAt).toLocaleDateString("en-IN")}`
                                  : "Private to you"}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPartId(pt.id);
                                  setDraftNote(existing?.noteText || "");
                                }}
                                className="rounded-full bg-[#ECEEF3] dark:bg-white/10 hover:bg-[#181A1F] hover:text-white px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                {existing ? "Edit Note" : "Add Note"}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: STAR LADDER & PROGRESS */}
              {activeTab === "progress" && (
                <div className="space-y-6">
                  <StarLadder completedCount={completedCount} totalCount={totalParts} />

                  <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-5 shadow-sm">
                    <h3 className="text-xl font-bold text-[#181A1F] dark:text-white">
                      Chapter-by-Chapter Breakdown
                    </h3>
                    <div className="space-y-4">
                      {course.chapters.map((ch) => {
                        const done = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                        const pct = ch.parts.length > 0 ? Math.round((done / ch.parts.length) * 100) : 0;
                        return (
                          <div key={ch.id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-semibold text-[#181A1F] dark:text-white">{ch.title}</span>
                              <span className="font-mono text-xs font-bold text-blue-600">
                                {done}/{ch.parts.length} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-[#ECEEF3] dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: ACCOUNT & INVOICE */}
              {activeTab === "account" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
                    <h3 className="text-xl font-bold text-[#181A1F] dark:text-white">
                      Profile &amp; Enrollment
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between py-2 border-b border-black/[0.05] dark:border-white/[0.07]">
                        <span className="text-slate-500">Full Name</span>
                        <span className="font-semibold">{displayName}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-black/[0.05] dark:border-white/[0.07]">
                        <span className="text-slate-500">Email</span>
                        <span className="font-mono text-xs">{displayEmail || "Not signed in"}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-black/[0.05] dark:border-white/[0.07]">
                        <span className="text-slate-500">Role</span>
                        <Badge variant="violet">{displayRole.toUpperCase()}</Badge>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-slate-500">Course Access</span>
                        <Badge variant={hasPurchased ? "success" : "amber"}>
                          {hasPurchased ? "Full Access Active" : "Free Preview"}
                        </Badge>
                      </div>
                    </div>

                    {purchase?.id ? (
                      <a href={`/api/invoice/${purchase.id}`} target="_blank" rel="noopener noreferrer" className="block pt-2">
                        <Button variant="teal" size="md" className="w-full">
                          <Download className="h-4 w-4" /> Download GST Tax Invoice (₹{purchase.amountInr})
                        </Button>
                      </a>
                    ) : !hasPurchased ? (
                      <div className="pt-2">
                        <Button
                          variant="primary"
                          size="md"
                          className="w-full"
                          onClick={() => setCheckoutOpen(true)}
                        >
                          Unlock Full Course • ₹{course.priceInr}
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
                    <h3 className="text-xl font-bold text-[#181A1F] dark:text-white">
                      Privacy &amp; Data Rights (DPDP Act)
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Download a complete JSON copy of your profile, lesson progress, private notes, and purchase records anytime.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="outline" size="sm" onClick={handleDpdpExport}>
                        <Download className="h-4 w-4" /> Export My Data (JSON)
                      </Button>
                      <Link href="/contact">
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" /> Request Account Deletion
                        </Button>
                      </Link>
                    </div>
                    {dpdpMsg && <p className="text-xs font-semibold text-blue-600">{dpdpMsg}</p>}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Glowing 3D AI Study Copilot Drawer */}
      {aiOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-end p-4">
          <div className="w-full max-w-md rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/10 dark:border-white/10 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-full bg-gradient-to-br from-[#2563EB] to-[#60A5FA] text-white font-bold text-xs flex items-center justify-center shadow-[0_0_24px_rgba(37,99,235,0.55)]">
                  AI
                </span>
                <div>
                  <h3 className="font-bold text-base text-[#181A1F] dark:text-white">
                    InstantKA Study Copilot
                  </h3>
                  <p className="text-[11px] text-slate-500">Live recommendations from your progress</p>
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

            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-100">
                <Sparkles className="h-3.5 w-3.5" /> Recommended Next Step
              </div>
              <p className="text-sm font-semibold leading-snug">
                {resumePart
                  ? `Finish "${resumePart.title}" (${Math.round(resumePart.durationSeconds / 60)} min) to push your completion to ${Math.min(100, Math.round(((completedCount + 1) / Math.max(1, totalParts)) * 100))}%.`
                  : "You have completed every lesson in the course!"}
              </p>
              {resumePart && (
                <Link
                  href={`/course/${resumePart.id}`}
                  onClick={() => setAiOpen(false)}
                  className="inline-flex items-center gap-1.5 mt-1 rounded-full bg-white text-blue-700 px-3.5 py-1.5 text-xs font-bold hover:bg-blue-50"
                >
                  Jump to Lesson <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Shortcuts</p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("notes");
                  setAiOpen(false);
                }}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F2F3F7] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-semibold cursor-pointer"
              >
                <span>Review my {savedNotesCount} saved revision notes</span>
                <ArrowRight className="h-3.5 w-3.5 text-blue-600" />
              </button>
              <Link
                href="/word-rain"
                onClick={() => setAiOpen(false)}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F2F3F7] dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-white/10 px-4 py-3 text-xs font-semibold"
              >
                <span>Play 60s Word Rain recall sprint</span>
                <ArrowRight className="h-3.5 w-3.5 text-blue-600" />
              </Link>
            </div>
          </div>
        </div>
      )}
      {course && (
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          priceInr={course.priceInr}
          originalPriceInr={course.originalPriceInr}
        />
      )}
    </div>
  );
}
