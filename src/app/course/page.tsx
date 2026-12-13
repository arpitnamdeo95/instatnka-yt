"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ChevronDown,
  PlayCircle,
  CheckCircle2,
  Lock,
  BookOpen,
  ArrowRight,
  Search,
  Clock,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import type { SingleCourseData } from "@/lib/course-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

type LessonFilter = "all" | "remaining" | "completed";

interface CourseSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  priceInr: number;
  originalPriceInr: number;
  partsCount: number;
  owned: boolean;
}

function CourseOverviewInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const requestedCourseId = searchParams.get("courseId") || "";

  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [allCourses, setAllCourses] = useState<CourseSummary[]>([]);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [watchedPctMap, setWatchedPctMap] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<LessonFilter>("all");
  const [search, setSearch] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    const url = requestedCourseId
      ? `/api/course/catalog?courseId=${encodeURIComponent(requestedCourseId)}`
      : "/api/course/catalog";
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCourse(d.course || null);
        if (Array.isArray(d.allCourses)) setAllCourses(d.allCourses);
        setHasPurchased(Boolean(d.hasPurchased));
        if (d.course?.chapters) {
          const openMap: Record<string, boolean> = {};
          for (const ch of d.course.chapters) openMap[ch.id] = true;
          setOpenChapters(openMap);
        }
        if (d.progressMap) {
          const done: Record<string, boolean> = {};
          const pct: Record<string, number> = {};
          for (const [partId, prog] of Object.entries(d.progressMap)) {
            const p = prog as { completed?: boolean; watchedPercent?: number };
            if (p.completed) done[partId] = true;
            if (typeof p.watchedPercent === "number") pct[partId] = p.watchedPercent;
          }
          setCompletedIds(done);
          setWatchedPctMap(pct);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [requestedCourseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-8 text-sm text-muted">
        Loading your course curriculum...
      </div>
    );
  }

  if (!configured || !course) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <Card className="max-w-lg w-full p-8 text-center space-y-4">
          <h1 className="font-serif text-2xl text-forest">Course Not Loaded</h1>
          <p className="text-sm text-muted">
            {!configured
              ? "Supabase is not configured yet. Add your Supabase credentials in .env.local and run the migrations + seed script."
              : "No published course found in Supabase. Run supabase/seed_single_course.sql."}
          </p>
          <Link href="/">
            <Button variant="primary">Back to Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const allParts = course.chapters.flatMap((c) => c.parts);
  const completedCount = allParts.filter((p) => completedIds[p.id]).length;
  const progressPct = allParts.length > 0 ? Math.round((completedCount / allParts.length) * 100) : 0;
  const totalMinutes = Math.round(
    allParts.reduce((sum, p) => sum + (p.durationSeconds || 0), 0) / 60
  );
  const resumePart = allParts.find((p) => !completedIds[p.id]) ?? allParts[0];

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        {allCourses.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-muted mr-1">All Courses:</span>
            {allCourses.map((c) => {
              const active = c.id === course.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => router.push(`/course?courseId=${c.id}`)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#141B5E] text-white border-transparent"
                      : "bg-white text-forest border-forest/15 hover:border-[#2563EB]"
                  }`}
                >
                  {c.title} {c.owned ? "• Owned" : `• ₹${c.priceInr}`}
                </button>
              );
            })}
          </div>
        )}
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-forest transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" /> Student Dashboard
          </Link>
          <Link href="/progress" className="text-xs font-semibold text-peacock hover:underline">
            View Star Ladder →
          </Link>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest via-[#142341] to-[#0B1528] p-6 sm:p-8 text-white shadow-xl border border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-xs font-semibold text-gold">
              <Sparkles className="h-3.5 w-3.5" />
              {hasPurchased ? "Full Course Enrolled" : "Free Preview Access"}
            </span>
            <span className="text-xs font-mono text-white/75 flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-gold" />
              {totalMinutes} mins • {completedCount} / {allParts.length} Parts Completed
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
              {course.title}
            </h1>
            <p className="text-sm text-white/75 max-w-2xl">{course.subtitle}</p>
          </div>

          <div className="space-y-1.5 max-w-xl">
            <div className="flex justify-between text-xs text-white/75">
              <span>Overall Course Progress</span>
              <span className="font-mono font-bold text-gold">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-gold to-terracotta transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {resumePart && (
              <Link href={`/course/${resumePart.id}`}>
                <Button variant="primary" size="md">
                  <PlayCircle className="h-4 w-4" />
                  {completedCount > 0 ? "Resume Where I Stopped" : "Start Part 1"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
            {!hasPurchased && (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-[#C9F269] hover:bg-white text-[#141B5E] text-sm font-extrabold shadow-md transition-all cursor-pointer"
              >
                Unlock Full Course • ₹{course.priceInr}
              </button>
            )}
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lessons or chapters..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-forest/15 bg-cream-2 text-sm text-ink focus:outline-none focus:border-forest"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "remaining", "completed"] as LessonFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  filter === f
                    ? "bg-forest text-white shadow-sm"
                    : "bg-cream-2 text-forest/80 border border-forest/15 hover:border-forest/40"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Chapters Accordion */}
        <div className="space-y-4">
          {course.chapters.map((ch) => {
            const isOpen = !!openChapters[ch.id];
            const filteredParts = ch.parts.filter((pt) => {
              const matchesSearch =
                !search.trim() ||
                pt.title.toLowerCase().includes(search.toLowerCase()) ||
                ch.title.toLowerCase().includes(search.toLowerCase());
              const isDone = !!completedIds[pt.id];
              const matchesFilter =
                filter === "all" ||
                (filter === "completed" && isDone) ||
                (filter === "remaining" && !isDone);
              return matchesSearch && matchesFilter;
            });

            if (filteredParts.length === 0 && (search.trim() || filter !== "all")) {
              return null;
            }

            const chDone = ch.parts.filter((p) => completedIds[p.id]).length;

            return (
              <Card key={ch.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setOpenChapters((p) => ({ ...p, [ch.id]: !p[ch.id] }))
                  }
                  className="w-full p-5 flex items-center justify-between text-left bg-cream-2 hover:bg-sand/40 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-forest">
                        {ch.title}
                      </h2>
                      <Badge variant={chDone === ch.parts.length && ch.parts.length > 0 ? "success" : "teal"}>
                        {chDone}/{ch.parts.length} Done
                      </Badge>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {ch.parts.length} Video Lessons + Slide-Style E-Book
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-forest transition-transform shrink-0 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="divide-y divide-forest/10 border-t border-forest/10">
                    {filteredParts.map((pt, idx) => {
                      const isDone = !!completedIds[pt.id];
                      const prevPart = idx > 0 ? ch.parts[idx - 1] : null;
                      const lockedByAccess = !pt.isFreePreview && !hasPurchased;
                      const lockedByOrder =
                        course.sequentialUnlock &&
                        prevPart &&
                        !completedIds[prevPart.id];
                      const isLocked = lockedByAccess || lockedByOrder;
                      const watchedPct = watchedPctMap[pt.id] || 0;

                      return (
                        <div
                          key={pt.id}
                          className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 bg-cream/60 hover:bg-cream transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {isLocked ? (
                              <div className="h-10 w-10 rounded-xl bg-sand/60 flex items-center justify-center shrink-0">
                                <Lock className="h-4 w-4 text-muted" />
                              </div>
                            ) : isDone ? (
                              <div className="h-10 w-10 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded-xl bg-terracotta/15 flex items-center justify-center shrink-0">
                                <PlayCircle className="h-5 w-5 text-terracotta" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold text-sm text-forest">{pt.title}</p>
                                {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                              </div>
                              <p className="text-xs text-muted flex items-center gap-2 mt-0.5 flex-wrap">
                                <span>{Math.round(pt.durationSeconds / 60)} mins</span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" /> {pt.ebookPagesCount} E-Book Slides
                                </span>
                                {watchedPct > 0 && !isDone && (
                                  <>
                                    <span>•</span>
                                    <span className="text-peacock font-semibold">{watchedPct}% watched</span>
                                  </>
                                )}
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
                            <Link href={`/course/${pt.id}`}>
                              <Button variant={isDone ? "outline" : "primary"} size="sm">
                                {isDone ? "Rewatch" : "Watch Lesson"}
                              </Button>
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        courseId={course.id}
        courseTitle={course.title}
        priceInr={course.priceInr}
        originalPriceInr={course.originalPriceInr}
      />
    </div>
  );
}

export default function CourseOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Loading courses...</div>}>
      <CourseOverviewInner />
    </Suspense>
  );
}
