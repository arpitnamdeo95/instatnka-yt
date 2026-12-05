"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  PlayCircle,
  CheckCircle2,
  Lock,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import type { SingleCourseData } from "@/lib/course-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function CourseOverviewPage() {
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCourse(d.course || null);
        setHasPurchased(Boolean(d.hasPurchased));
        if (d.course?.chapters?.[0]) {
          setOpenChapters({ [d.course.chapters[0].id]: true });
        }
        if (d.progressMap) {
          const done: Record<string, boolean> = {};
          for (const [partId, prog] of Object.entries(d.progressMap)) {
            if ((prog as { completed?: boolean }).completed) {
              done[partId] = true;
            }
          }
          setCompletedIds(done);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-8 text-sm text-muted">
        Loading course from database...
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
            <Button variant="primary">Back to Sales Page</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const allParts = course.chapters.flatMap((c) => c.parts);
  const completedCount = allParts.filter((p) => completedIds[p.id]).length;
  const progressPct = allParts.length > 0 ? Math.round((completedCount / allParts.length) * 100) : 0;
  const resumePart = allParts.find((p) => !completedIds[p.id]) ?? allParts[0];

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <Card className="p-6 bg-forest text-cream border-none space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge className="bg-gold/25 text-gold border border-gold/40">
              {hasPurchased ? "Enrolled Course" : "Free Preview Access"}
            </Badge>
            <span className="text-xs font-mono text-sage">
              {completedCount} / {allParts.length} Parts Completed
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl text-cream">
            {course.title}
          </h1>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-sage">
              <span>Overall Progress</span>
              <span className="font-mono font-bold text-gold">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gold transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {resumePart && (
            <Link href={`/course/${resumePart.id}`} className="inline-block">
              <Button variant="primary" size="md">
                <PlayCircle className="h-4 w-4" />
                {completedCount > 0 ? "Resume Where I Stopped" : "Start Part 1"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </Card>

        <div className="space-y-4">
          {course.chapters.map((ch) => {
            const isOpen = !!openChapters[ch.id];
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
                    <h2 className="font-serif text-lg sm:text-xl text-forest">
                      {ch.title}
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      {ch.parts.length} Video Lessons + Slide E-Book
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-forest transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="divide-y divide-forest/10 border-t border-forest/10">
                    {ch.parts.map((pt, idx) => {
                      const isDone = !!completedIds[pt.id];
                      const prevPart = idx > 0 ? ch.parts[idx - 1] : null;
                      const lockedByAccess = !pt.isFreePreview && !hasPurchased;
                      const lockedByOrder =
                        course.sequentialUnlock &&
                        prevPart &&
                        !completedIds[prevPart.id];
                      const isLocked = lockedByAccess || lockedByOrder;

                      return (
                        <div
                          key={pt.id}
                          className="p-4 sm:px-6 flex items-center justify-between gap-4 bg-cream/60"
                        >
                          <div className="flex items-center gap-3">
                            {isLocked ? (
                              <Lock className="h-5 w-5 text-muted shrink-0" />
                            ) : isDone ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                            ) : (
                              <PlayCircle className="h-5 w-5 text-terracotta shrink-0" />
                            )}
                            <div>
                              <p className="font-semibold text-sm text-forest">
                                {pt.title}
                              </p>
                              <p className="text-xs text-muted flex items-center gap-2 mt-0.5">
                                <span>{Math.round(pt.durationSeconds / 60)} mins</span>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" /> {pt.ebookPagesCount} E-Book Slides
                                </span>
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
                                {isDone ? "Rewatch" : "Watch"}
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
    </div>
  );
}
