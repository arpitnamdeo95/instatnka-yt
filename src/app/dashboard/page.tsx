"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  BookOpen,
  FileText,
  Trophy,
  User,
  Shield,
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
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { StarLadder } from "@/components/ui/StarLadder";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { RadarMastery3D, type RadarAxis } from "@/components/dashboard/RadarMastery3D";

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
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchase, setPurchase] = useState<PurchaseInfo | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, ProgressEntry>>({});
  const [notesMap, setNotesMap] = useState<Record<string, { noteText: string; updatedAt: string }>>({});
  const [profile, setProfile] = useState<UserProfileInfo | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [aiOpen, setAiOpen] = useState(false);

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

  // Build 6-axis Radar Chart from real lesson progress (falls back cleanly to 6 course dimensions)
  const radarAxes: RadarAxis[] = useMemo(() => {
    if (allParts.length >= 6) {
      return allParts.slice(0, 6).map((pt, i) => {
        const prog = progressMap[pt.id];
        const pct = prog?.completed ? 100 : Math.max(18, prog?.watchedPercent || 18);
        const shortLabel = pt.title.replace(/^Part\s*\d+\s*[:–-]\s*/i, "").split(" ")[0] || `Part ${i + 1}`;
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
      const pct = prog?.completed ? 100 : prog?.watchedPercent ? Math.max(20, prog.watchedPercent) : Math.max(20, progressPct);
      return {
        label,
        value: pct,
        detail: pt ? pt.title : `${progressPct}% overall`,
      };
    });
  }, [allParts, progressMap, progressPct]);

  // Filtered parts for live search
  const filteredParts = useMemo(() => {
    if (!searchQuery.trim()) return allParts;
    const q = searchQuery.toLowerCase();
    return allParts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (notesMap[p.id]?.noteText || "").toLowerCase().includes(q)
    );
  }, [allParts, notesMap, searchQuery]);

  // Mastery rows for Bottom-Right Bento card (Chapters or Parts)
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
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "curriculum", label: "Lessons", icon: BookOpen },
    { id: "notes", label: "Notes", icon: FileText },
    { id: "progress", label: "Star Ladder", icon: Trophy },
    { id: "account", label: "Account", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* Slim Architectural Icon Rail (Desktop) */}
      <aside className="hidden md:flex md:w-[78px] flex-col items-center justify-between py-5 bg-[#F2F3F7] dark:bg-[#0B101B] border-r border-black/[0.05] dark:border-white/[0.06] sticky top-0 h-screen shrink-0 z-30">
        {/* Top Sharp Geometric Logo */}
        <Link
          href="/"
          title={brandConfig.name}
          className="h-11 w-11 rounded-2xl bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
        >
          <span className="font-serif font-black text-lg tracking-tighter text-[#181A1F] dark:text-white">
            {brandConfig.logoMark}
          </span>
        </Link>

        {/* Center Navigation Icons */}
        <nav className="flex flex-col items-center gap-2.5" aria-label="Dashboard Navigation">
          {railItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => setActiveTab(item.id)}
                className={`group relative h-11 w-11 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-[#181A1F] dark:bg-blue-600 text-white shadow-[0_8px_20px_-4px_rgba(24,26,31,0.45)] scale-105"
                    : "text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-white/10 hover:text-[#181A1F] dark:hover:text-white"
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                <span className="pointer-events-none absolute left-14 rounded-lg bg-[#181A1F] text-white px-2.5 py-1 text-[11px] font-semibold opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all whitespace-nowrap shadow-lg z-50">
                  {item.label}
                </span>
              </button>
            );
          })}

          {displayRole === "admin" && (
            <Link
              href="/admin"
              title="Open Admin Console"
              className="group relative mt-2 h-11 w-11 rounded-2xl flex items-center justify-center bg-terracotta/12 text-terracotta hover:bg-terracotta hover:text-white transition-all"
            >
              <Shield className="h-[19px] w-[19px]" />
              <span className="pointer-events-none absolute left-14 rounded-lg bg-[#181A1F] text-white px-2.5 py-1 text-[11px] font-semibold opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all whitespace-nowrap shadow-lg z-50">
                Admin Console
              </span>
            </Link>
          )}
        </nav>

        {/* Bottom Glowing 3D Cobalt AI Orb */}
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          title="InstantKA Study Assistant"
          className="relative group h-12 w-12 rounded-full flex items-center justify-center cursor-pointer focus:outline-none"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-600 via-sky-400 to-cyan-300 blur-md opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"
          />
          <span className="relative h-11 w-11 rounded-full bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA] text-white font-bold text-xs tracking-wider shadow-[inset_0_2px_6px_rgba(255,255,255,0.55),0_8px_20px_rgba(37,99,235,0.45)] flex items-center justify-center group-hover:scale-105 transition-transform">
            AI
          </span>
        </button>
      </aside>

      {/* Main Bento Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Minimalist Top Bar */}
        <header className="sticky top-0 z-20 bg-[#F2F3F7]/90 dark:bg-[#0B101B]/90 backdrop-blur-xl border-b border-black/[0.04] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-4 max-w-[1440px] mx-auto w-full">
            {/* Search Bar */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <Link href="/" className="md:hidden font-serif font-black text-lg text-[#181A1F] dark:text-white shrink-0">
                {brandConfig.logoMark}
              </Link>
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lessons, chapters, or notes..."
                  className="w-full h-10 pl-9 pr-4 rounded-2xl bg-white/80 dark:bg-[#151E32] border border-black/[0.05] dark:border-white/10 text-sm text-[#181A1F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                />
              </div>
            </div>

            {/* Right Utility Actions */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Link
                href="/course"
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#181A1F] dark:hover:text-white transition-colors"
              >
                <BookOpen className="h-4 w-4 text-slate-400" />
                All Lessons
              </Link>

              <span className="hidden lg:block h-4 w-px bg-black/10 dark:bg-white/10" />

              <Link
                href="/word-rain"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#181A1F] dark:hover:text-white transition-colors"
              >
                <Gamepad2 className="h-4 w-4 text-blue-500" />
                Word Rain
              </Link>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => setAiOpen(true)}
                title="Quick Study Assistant"
                className="relative h-9 w-9 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.05] dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-blue-500" />
              </button>

              {!user && !profile ? (
                <Link href="/login">
                  <Button variant="teal" size="sm">Sign In</Button>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    window.location.assign("/login");
                  }}
                  title="Sign Out"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white dark:bg-[#151E32] border border-black/[0.06] dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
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
                  {item.label}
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
              {/* TAB 1: BENTO OVERVIEW (Matches Reference + 3D Elements) */}
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* TOP-LEFT (8 COLS): LEARNING PROGRESS OVERVIEW + 3D COBALT RADAR */}
                  <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
                      <div>
                        <h1 className="text-xl sm:text-[22px] font-semibold tracking-tight text-[#181A1F] dark:text-white">
                          Learning Progress Overview
                        </h1>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Welcome back, {displayName} • {hasPurchased ? "Full Course Active" : "Free Preview Mode"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F3F7] dark:bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                        2026 Year-End Edition
                      </span>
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
                            <span className="text-slate-500 dark:text-slate-400">E-Book Slides Included</span>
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

                        {/* Bottom Pill Goal CTA */}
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

                      {/* Right 3D Interactive Glowing Cobalt Radar */}
                      <div className="md:col-span-6 flex items-center justify-center">
                        <RadarMastery3D axes={radarAxes} />
                      </div>
                    </div>
                  </div>

                  {/* TOP-RIGHT (4 COLS): 3D STUDY HUBS (Matches "Speaking Clubs" 2x2 Bento) */}
                  <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                        Study Hubs
                      </h2>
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
                      {/* 3D Tile 1: Next Video Lesson */}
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

                      {/* 3D Tile 2: Slide E-Book */}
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

                      {/* 3D Tile 3: Word Rain Free Game */}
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

                      {/* Tile 4: See All Lessons */}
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

                  {/* BOTTOM-LEFT (8 COLS): RECENT LESSONS & ACTIVITY (Matches "Recent Tests & Exams") */}
                  <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                        {searchQuery.trim() ? `Matching Lessons (${filteredParts.length})` : "Course Lessons & Activity"}
                      </h2>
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
                                  <Link href="/#buy">
                                    <span className="inline-flex items-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-semibold">
                                      Unlock
                                    </span>
                                  </Link>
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

                  {/* BOTTOM-RIGHT (4 COLS): CHAPTER MASTERY (Matches "Attendance Rate") */}
                  <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold tracking-tight text-[#181A1F] dark:text-white">
                          Chapter Mastery
                        </h2>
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
                          <strong className="text-[#181A1F] dark:text-white">{completedCount}</strong> lessons completed
                        </span>
                        <span className="h-3.5 w-px bg-black/10 dark:bg-white/10" />
                        <span>{savedNotesCount} notes saved</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("progress")}
                        className="w-full h-10 rounded-2xl bg-[#E8EAEE] dark:bg-white/10 hover:bg-[#181A1F] hover:text-white dark:hover:bg-blue-600 text-xs font-semibold text-[#181A1F] dark:text-white transition-all cursor-pointer"
                      >
                        View detailed report
                      </button>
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
                                  <Link href="/#buy">
                                    <Badge variant="amber">Unlock Course</Badge>
                                  </Link>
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
                      <Link href="/#buy" className="block pt-2">
                        <Button variant="primary" size="md" className="w-full">
                          Unlock Full Course • ₹{course.priceInr}
                        </Button>
                      </Link>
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
          <div className="w-full max-w-md rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/10 dark:border-white/10 shadow-2xl p-6 space-y-5 animate-in fade-in slide-in-from-right-4">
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
              {displayRole === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setAiOpen(false)}
                  className="w-full flex items-center justify-between rounded-2xl bg-terracotta/10 text-terracotta px-4 py-3 text-xs font-bold"
                >
                  <span>Switch to Admin Control Panel</span>
                  <Shield className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
