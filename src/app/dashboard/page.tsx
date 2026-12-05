"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  PlayCircle,
  FileText,
  Trophy,
  Gamepad2,
  User,
  Shield,
  LogOut,
  CheckCircle2,
  Lock,
  ArrowRight,
  Clock,
  Download,
  Save,
  Sparkles,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import type { SingleCourseData } from "@/lib/course-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { StarLadder } from "@/components/ui/StarLadder";
import { Mascot } from "@/components/ui/Mascot";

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

  // Note editing state
  const [editingPartId, setEditingPartId] = useState<string>("");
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

  const allParts = course ? course.chapters.flatMap((c) => c.parts) : [];
  const completedCount = allParts.filter((p) => progressMap[p.id]?.completed).length;
  const totalParts = allParts.length;
  const progressPct = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;
  const resumePart = allParts.find((p) => !progressMap[p.id]?.completed) ?? allParts[0] ?? null;
  const totalMinutes = Math.round(
    allParts.reduce((sum, p) => sum + (p.durationSeconds || 0), 0) / 60
  );
  const savedNotesCount = Object.keys(notesMap).length;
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

  const sidebarItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "curriculum",
      label: "Course Lessons",
      icon: BookOpen,
      badge: totalParts > 0 ? `${completedCount}/${totalParts}` : undefined,
    },
    {
      id: "notes",
      label: "Revision Notes",
      icon: FileText,
      badge: savedNotesCount > 0 ? String(savedNotesCount) : undefined,
    },
    { id: "progress", label: "Star Ladder", icon: Trophy, badge: `${progressPct}%` },
    { id: "account", label: "Account & Invoice", icon: User },
  ];

  const activeLabel = sidebarItems.find((i) => i.id === activeTab)?.label || "Dashboard";

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Royal Navy Sidebar */}
      <aside className="hidden md:flex md:w-68 flex-col bg-forest text-cream/85 shrink-0 border-r border-white/10 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link href="/" className="inline-flex items-baseline gap-0.5">
            <span className="font-serif text-xl font-bold text-white tracking-tight">
              {brandConfig.logoText}
            </span>
            <span className="font-serif font-extrabold text-xl text-gold">
              {brandConfig.logoMark}
            </span>
          </Link>
          <span className="rounded-full bg-gold/20 border border-gold/40 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase text-gold">
            {displayRole === "admin" ? "ADMIN" : hasPurchased ? "PRO" : "PREVIEW"}
          </span>
        </div>

        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white text-forest font-bold shadow-md"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                      active ? "bg-terracotta text-white" : "bg-white/10 text-gold"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/10 space-y-1.5">
            <Link
              href="/word-rain"
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Gamepad2 className="h-4 w-4 text-gold" />
                Word Rain Game
              </span>
              <span className="text-[10px] font-mono uppercase text-gold">Free</span>
            </Link>

            <Link
              href="/course"
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <PlayCircle className="h-4 w-4 text-terracotta" />
                Full Course View
              </span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </Link>

            {displayRole === "admin" && (
              <Link
                href="/admin"
                className="mt-2 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold bg-terracotta text-white hover:bg-terracotta/90 shadow-sm transition-colors"
              >
                <Shield className="h-4 w-4" />
                Open Admin Console
              </Link>
            )}
          </div>
        </nav>

        {/* Bottom Access Status Card */}
        <div className="p-4 m-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-2.5 shrink-0">
          {hasPurchased ? (
            <>
              <div className="flex items-center gap-1.5 text-xs font-bold text-gold">
                <Sparkles className="h-3.5 w-3.5" /> Full Course Active
              </div>
              <p className="text-xs text-white/75 leading-relaxed">
                {purchase?.expiresAt
                  ? `Valid until ${new Date(purchase.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                  : "All lessons & slide e-books unlocked."}
              </p>
              {purchase?.id && (
                <a
                  href={`/api/invoice/${purchase.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline"
                >
                  <Download className="h-3.5 w-3.5" /> Download GST Invoice
                </a>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-xs font-bold text-gold">
                <Lock className="h-3.5 w-3.5" /> Free Preview Mode
              </div>
              <p className="text-xs text-white/75 leading-relaxed">
                Unlock all {totalParts || 6} video parts &amp; slide e-books for 1 full year.
              </p>
              <Link href="/#buy" className="block">
                <Button variant="primary" size="sm" className="w-full">
                  Unlock Course • ₹{course?.priceInr ?? 499}
                </Button>
              </Link>
            </>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-cream-2/95 backdrop-blur-md border-b border-forest/10">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link href="/" className="md:hidden inline-flex items-baseline gap-0.5 shrink-0">
                <span className="font-serif text-xl font-bold text-forest">{brandConfig.logoText}</span>
                <span className="font-serif font-extrabold text-xl text-terracotta">{brandConfig.logoMark}</span>
              </Link>
              <div className="min-w-0">
                <h1 className="font-serif text-lg sm:text-xl font-bold text-forest truncate">
                  {activeTab === "overview" ? `Welcome back, ${displayName}` : activeLabel}
                </h1>
                <p className="text-[11px] text-muted truncate hidden sm:block">
                  {displayEmail
                    ? `${displayEmail} • ${hasPurchased ? "Full Course Access" : "Free Preview"}`
                    : "Sign in to sync your lesson progress and private notes"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle />

              {displayRole === "admin" && (
                <Link href="/admin" className="md:hidden">
                  <Button variant="outline" size="sm">
                    <Shield className="h-3.5 w-3.5" /> Admin
                  </Button>
                </Link>
              )}

              {!user && !profile ? (
                <Link href="/login">
                  <Button variant="primary" size="sm">
                    Sign In
                  </Button>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    window.location.assign("/login");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-semibold text-forest hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-2.5">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-forest text-white shadow-sm"
                      : "bg-cream text-forest/80 border border-forest/15"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
              <div className="h-44 md:col-span-3 rounded-2xl bg-sand/50" />
              <div className="h-28 rounded-2xl bg-sand/40" />
              <div className="h-28 rounded-2xl bg-sand/40" />
              <div className="h-28 rounded-2xl bg-sand/40" />
            </div>
          ) : !configured || !course ? (
            <Card className="p-8 text-center space-y-4">
              <h2 className="font-serif text-2xl text-forest">Course Not Connected Yet</h2>
              <p className="text-sm text-muted max-w-md mx-auto">
                No published course was found in Supabase. Make sure your database migrations and seed script have been applied.
              </p>
              <Link href="/">
                <Button variant="primary">Return Home</Button>
              </Link>
            </Card>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Hero Course Cockpit Banner */}
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest via-[#142341] to-[#0B1528] p-6 sm:p-8 text-white shadow-xl border border-white/10">
                    <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-3 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-xs font-semibold text-gold">
                            <Sparkles className="h-3.5 w-3.5" />
                            {hasPurchased ? "Enrolled Student" : "Free Preview Access"}
                          </span>
                          <span className="text-xs font-mono text-white/70">
                            {totalParts} Lessons • {totalMinutes} mins total
                          </span>
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
                          {course.title}
                        </h2>
                        <p className="text-sm text-white/75 leading-relaxed">
                          {course.subtitle}
                        </p>

                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          {resumePart && (
                            <Link href={`/course/${resumePart.id}`}>
                              <Button variant="primary" size="md">
                                <PlayCircle className="h-4 w-4" />
                                {completedCount > 0 ? "Resume Next Lesson" : "Start Part 1"}
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            </Link>
                          )}
                          <Button
                            variant="outline"
                            size="md"
                            onClick={() => setActiveTab("curriculum")}
                            className="border-white/25 text-white hover:bg-white/10 hover:text-white"
                          >
                            Browse All Chapters
                          </Button>
                        </div>
                      </div>

                      {/* Radial Progress Ring + Mascot Card */}
                      <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 flex items-center gap-5 shrink-0">
                        <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
                          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                            <circle
                              cx="40"
                              cy="40"
                              r="33"
                              fill="none"
                              stroke="rgba(255,255,255,0.16)"
                              strokeWidth="7"
                            />
                            <circle
                              cx="40"
                              cy="40"
                              r="33"
                              fill="none"
                              stroke="url(#dashRingGrad)"
                              strokeWidth="7"
                              strokeLinecap="round"
                              strokeDasharray={2 * Math.PI * 33}
                              strokeDashoffset={2 * Math.PI * 33 * (1 - progressPct / 100)}
                            />
                            <defs>
                              <linearGradient id="dashRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#F5B041" />
                                <stop offset="100%" stopColor="#E85D3F" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <span className="absolute font-serif text-lg font-bold text-white">
                            {progressPct}%
                          </span>
                        </div>
                        <div className="space-y-1 min-w-[130px]">
                          <div className="flex items-center gap-2">
                            <Mascot
                              mood={completedCount > 0 ? "celebrating" : "happy"}
                              className="w-7 h-7 shrink-0"
                            />
                            <p className="text-[11px] font-mono uppercase tracking-wider text-gold">
                              Progress
                            </p>
                          </div>
                          <p className="text-sm font-bold text-white">
                            {completedCount} of {totalParts} Lessons
                          </p>
                          <p className="text-[11px] text-white/70">
                            {progressPct === 100 ? "Course Mastered!" : "Keep your streak going"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live KPI Row */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="p-5 hover:border-forest/30 transition-colors">
                      <div className="flex items-center justify-between text-xs font-medium text-muted">
                        <span>Lessons Completed</span>
                        <CheckCircle2 className="h-4 w-4 text-peacock" />
                      </div>
                      <p className="font-serif text-2xl sm:text-3xl font-bold text-forest mt-2">
                        {completedCount} <span className="text-base font-normal text-muted">/ {totalParts}</span>
                      </p>
                      <p className="text-xs text-peacock font-medium mt-1">
                        {totalParts - completedCount === 0
                          ? "All lessons completed!"
                          : `${totalParts - completedCount} remaining`}
                      </p>
                    </Card>

                    <Card className="p-5 hover:border-forest/30 transition-colors">
                      <div className="flex items-center justify-between text-xs font-medium text-muted">
                        <span>Course Duration</span>
                        <Clock className="h-4 w-4 text-terracotta" />
                      </div>
                      <p className="font-serif text-2xl sm:text-3xl font-bold text-forest mt-2">
                        {totalMinutes} min
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {course.chapters.length} structured chapters
                      </p>
                    </Card>

                    <Card className="p-5 hover:border-forest/30 transition-colors">
                      <div className="flex items-center justify-between text-xs font-medium text-muted">
                        <span>Revision Notes</span>
                        <FileText className="h-4 w-4 text-gold" />
                      </div>
                      <p className="font-serif text-2xl sm:text-3xl font-bold text-forest mt-2">
                        {savedNotesCount}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("notes")}
                        className="text-xs text-terracotta font-semibold hover:underline mt-1 cursor-pointer"
                      >
                        Open my notes →
                      </button>
                    </Card>

                    <Card className="p-5 hover:border-forest/30 transition-colors">
                      <div className="flex items-center justify-between text-xs font-medium text-muted">
                        <span>Enrollment Status</span>
                        <Sparkles className="h-4 w-4 text-gold" />
                      </div>
                      <p className="font-serif text-xl sm:text-2xl font-bold text-forest mt-2">
                        {hasPurchased ? "Full Access" : "Free Preview"}
                      </p>
                      {hasPurchased ? (
                        <p className="text-xs text-emerald-700 font-semibold mt-1">
                          {purchase?.expiresAt
                            ? `Until ${new Date(purchase.expiresAt).toLocaleDateString("en-IN")}`
                            : "Active"}
                        </p>
                      ) : (
                        <Link
                          href="/#buy"
                          className="text-xs text-terracotta font-semibold hover:underline mt-1 inline-block"
                        >
                          Unlock ₹{course.priceInr} →
                        </Link>
                      )}
                    </Card>
                  </div>

                  {/* Up Next + Star Ladder Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-serif text-xl font-bold text-forest">
                            Your Lesson Roadmap
                          </h3>
                          <p className="text-xs text-muted">
                            Pick up right where you left off. Progress syncs automatically.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("curriculum")}
                          className="text-xs font-semibold text-terracotta hover:underline cursor-pointer"
                        >
                          View all →
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {allParts.slice(0, 5).map((pt) => {
                          const prog = progressMap[pt.id];
                          const isDone = Boolean(prog?.completed);
                          const isLocked = !pt.isFreePreview && !hasPurchased;
                          return (
                            <div
                              key={pt.id}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-cream/70 p-3.5 hover:border-forest/30 transition-all"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {isLocked ? (
                                  <div className="h-9 w-9 rounded-xl bg-sand/70 flex items-center justify-center shrink-0">
                                    <Lock className="h-4 w-4 text-muted" />
                                  </div>
                                ) : isDone ? (
                                  <div className="h-9 w-9 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                  </div>
                                ) : (
                                  <div className="h-9 w-9 rounded-xl bg-terracotta/15 flex items-center justify-center shrink-0">
                                    <PlayCircle className="h-4 w-4 text-terracotta" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-semibold text-sm text-forest truncate">
                                    {pt.title}
                                  </p>
                                  <p className="text-xs text-muted flex items-center gap-2">
                                    <span>{Math.round(pt.durationSeconds / 60)} min</span>
                                    <span>•</span>
                                    <span>{pt.ebookPagesCount} slides</span>
                                    {prog?.watchedPercent ? (
                                      <>
                                        <span>•</span>
                                        <span className="text-peacock font-semibold">
                                          {prog.watchedPercent}% watched
                                        </span>
                                      </>
                                    ) : null}
                                  </p>
                                </div>
                              </div>

                              {isLocked ? (
                                <Link href="/#buy" className="shrink-0">
                                  <Badge variant="amber">Unlock</Badge>
                                </Link>
                              ) : (
                                <Link href={`/course/${pt.id}`} className="shrink-0">
                                  <Button variant={isDone ? "outline" : "primary"} size="sm">
                                    {isDone ? "Rewatch" : "Watch"}
                                  </Button>
                                </Link>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </Card>

                    <div className="space-y-4">
                      <StarLadder completedCount={completedCount} totalCount={totalParts} />

                      <Card className="p-5 bg-gradient-to-br from-gold/15 to-cream-2 border-gold/30 space-y-3">
                        <div className="flex items-center gap-2">
                          <Gamepad2 className="h-5 w-5 text-terracotta" />
                          <h3 className="font-serif text-lg font-bold text-forest">
                            Quick Revision Break?
                          </h3>
                        </div>
                        <p className="text-xs text-muted leading-relaxed">
                          Sharpen your Current Affairs recall with our free 60-second Word Rain challenge.
                        </p>
                        <Link href="/word-rain" className="block">
                          <Button variant="outline" size="sm" className="w-full">
                            Play Word Rain Free <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </Card>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CURRICULUM */}
              {activeTab === "curriculum" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-forest">{course.title}</h2>
                      <p className="text-sm text-muted">
                        {completedCount} of {totalParts} lessons completed • {totalMinutes} minutes of crisp video + slide e-books
                      </p>
                    </div>
                    <Link href="/course">
                      <Button variant="outline" size="sm">
                        Open Standalone Player <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>

                  {course.chapters.map((ch) => {
                    const chDone = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                    return (
                      <Card key={ch.id} className="overflow-hidden">
                        <div className="p-5 bg-sand/30 border-b border-forest/10 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-xl font-bold text-forest">{ch.title}</h3>
                            <p className="text-xs text-muted mt-0.5">
                              {ch.parts.length} video lessons + slide e-book
                            </p>
                          </div>
                          <Badge variant={chDone === ch.parts.length && ch.parts.length > 0 ? "success" : "teal"}>
                            {chDone} / {ch.parts.length} Completed
                          </Badge>
                        </div>

                        <div className="divide-y divide-forest/10">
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
                                className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 hover:bg-cream/60 transition-colors"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  {isLocked ? (
                                    <Lock className="h-5 w-5 text-muted shrink-0" />
                                  ) : isDone ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                                  ) : (
                                    <PlayCircle className="h-5 w-5 text-terracotta shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="font-semibold text-sm text-forest">{pt.title}</p>
                                      {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                                    </div>
                                    <p className="text-xs text-muted flex items-center gap-2 mt-0.5">
                                      <span>{Math.round(pt.durationSeconds / 60)} mins</span>
                                      <span>•</span>
                                      <span>{pt.ebookPagesCount} E-Book Slides</span>
                                      {notesMap[pt.id] && (
                                        <>
                                          <span>•</span>
                                          <span className="text-peacock font-semibold">Has note</span>
                                        </>
                                      )}
                                    </p>
                                  </div>
                                </div>

                                {isLocked ? (
                                  <Link href="/#buy">
                                    <Badge variant="amber">Unlock Course</Badge>
                                  </Link>
                                ) : (
                                  <Link href={`/course/${pt.id}`}>
                                    <Button variant={isDone ? "outline" : "primary"} size="sm">
                                      {isDone ? "Rewatch" : "Start Lesson"}
                                    </Button>
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: REVISION NOTES */}
              {activeTab === "notes" && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-forest">My Private Revision Notes</h2>
                    <p className="text-sm text-muted">
                      Every note you write inside a lesson is saved privately to your Supabase account.
                    </p>
                  </div>

                  {noteStatus && (
                    <Card className="p-3 bg-peacock/10 border-peacock/30 text-xs font-semibold text-peacock">
                      {noteStatus}
                    </Card>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allParts.map((pt) => {
                      const existing = notesMap[pt.id];
                      const isEditing = editingPartId === pt.id;
                      return (
                        <Card key={pt.id} className="p-5 flex flex-col justify-between gap-3">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/course/${pt.id}`}
                                className="font-semibold text-sm text-forest hover:text-terracotta transition-colors"
                              >
                                {pt.title}
                              </Link>
                              {existing ? (
                                <Badge variant="teal">Saved</Badge>
                              ) : (
                                <Badge variant="default">Empty</Badge>
                              )}
                            </div>

                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={4}
                                  value={draftNote}
                                  onChange={(e) => setDraftNote(e.target.value)}
                                  placeholder="Write key facts, dates, or memory hooks..."
                                  className="w-full rounded-xl border border-forest/20 bg-cream p-3 text-sm text-ink focus:outline-none focus:border-forest"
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
                              <p className="text-xs text-muted whitespace-pre-wrap leading-relaxed min-h-[48px]">
                                {existing?.noteText || "No revision note written for this lesson yet."}
                              </p>
                            )}
                          </div>

                          {!isEditing && (
                            <div className="flex items-center justify-between pt-2 border-t border-forest/10">
                              <span className="text-[11px] text-muted">
                                {existing?.updatedAt
                                  ? `Updated ${new Date(existing.updatedAt).toLocaleDateString("en-IN")}`
                                  : "Private to you"}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingPartId(pt.id);
                                  setDraftNote(existing?.noteText || "");
                                }}
                              >
                                {existing ? "Edit Note" : "Add Note"}
                              </Button>
                            </div>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: STAR LADDER & PROGRESS */}
              {activeTab === "progress" && (
                <div className="space-y-6">
                  <StarLadder completedCount={completedCount} totalCount={totalParts} />

                  <Card className="p-6 space-y-4">
                    <h3 className="font-serif text-xl font-bold text-forest">
                      Chapter-by-Chapter Breakdown
                    </h3>
                    <div className="space-y-4">
                      {course.chapters.map((ch) => {
                        const done = ch.parts.filter((p) => progressMap[p.id]?.completed).length;
                        const pct = ch.parts.length > 0 ? Math.round((done / ch.parts.length) * 100) : 0;
                        return (
                          <div key={ch.id} className="space-y-1.5">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-semibold text-forest">{ch.title}</span>
                              <span className="font-mono text-xs font-bold text-peacock">
                                {done}/{ch.parts.length} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-cream border border-forest/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-forest via-peacock to-gold transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 5: ACCOUNT & INVOICE */}
              {activeTab === "account" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="p-6 space-y-4">
                    <h3 className="font-serif text-xl font-bold text-forest">Profile &amp; Enrollment</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between py-2 border-b border-forest/10">
                        <span className="text-muted">Full Name</span>
                        <span className="font-semibold text-forest">{displayName}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-forest/10">
                        <span className="text-muted">Email</span>
                        <span className="font-mono text-xs text-forest">{displayEmail || "Not signed in"}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-forest/10">
                        <span className="text-muted">Role</span>
                        <Badge variant="violet">{displayRole.toUpperCase()}</Badge>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-muted">Course Access</span>
                        <Badge variant={hasPurchased ? "success" : "amber"}>
                          {hasPurchased ? "Full Access Active" : "Free Preview"}
                        </Badge>
                      </div>
                    </div>

                    {purchase?.id && (
                      <div className="pt-2">
                        <a href={`/api/invoice/${purchase.id}`} target="_blank" rel="noopener noreferrer">
                          <Button variant="primary" size="sm" className="w-full">
                            <Download className="h-4 w-4" /> Download GST Tax Invoice (₹{purchase.amountInr})
                          </Button>
                        </a>
                      </div>
                    )}
                  </Card>

                  <Card className="p-6 space-y-4">
                    <h3 className="font-serif text-xl font-bold text-forest">
                      Privacy &amp; Data Rights (DPDP Act)
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      You can download a complete JSON copy of your profile, progress, notes, and purchase records at any time.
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
                    {dpdpMsg && <p className="text-xs font-semibold text-peacock">{dpdpMsg}</p>}
                  </Card>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
