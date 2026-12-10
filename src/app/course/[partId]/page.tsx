"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  PlayCircle,
  Save,
  ListVideo,
} from "lucide-react";
import type { CoursePart } from "@/lib/course-data";
import { ProtectedVideoPlayer } from "@/components/course/ProtectedVideoPlayer";
import {
  SlideEbookViewer,
  type EbookPageItem,
} from "@/components/course/SlideEbookViewer";
import { LessonExtrasSection } from "@/components/course/LessonExtrasSection";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function CoursePartPlayerInner() {
  const params = useParams<{ partId: string }>();
  const router = useRouter();

  const [allParts, setAllParts] = useState<CoursePart[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [hasPurchased, setHasPurchased] = useState(false);
  const [part, setPart] = useState<CoursePart | null>(null);
  const [nextPart, setNextPart] = useState<CoursePart | null>(null);
  const [playbackUrl, setPlaybackUrl] = useState("");
  const [accessError, setAccessError] = useState("");
  const [watermarkLabel, setWatermarkLabel] = useState("");
  const [initialSeconds, setInitialSeconds] = useState(0);
  const [initialEbookPage, setInitialEbookPage] = useState(1);
  const [showEbook, setShowEbook] = useState(false);
  const [ebookPages, setEbookPages] = useState<EbookPageItem[]>([]);
  const [videoEnded, setVideoEnded] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState("");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setLoading(true);
      setAccessError("");
      setPlaybackUrl("");
      setVideoEnded(false);
      setShowEbook(false);
    });

    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        const parts: CoursePart[] = (d.course?.chapters || []).flatMap(
          (c: { parts: CoursePart[] }) => c.parts
        );
        setAllParts(parts);
        setHasPurchased(Boolean(d.hasPurchased));
        const doneMap: Record<string, boolean> = {};
        if (d.progressMap) {
          for (const [k, v] of Object.entries(d.progressMap)) {
            if ((v as { completed?: boolean }).completed) doneMap[k] = true;
          }
        }
        setCompletedMap(doneMap);

        const idx = parts.findIndex((p) => p.id === params.partId);
        const found = idx >= 0 ? parts[idx] : parts[0] || null;
        setPart(found);
        setNextPart(idx >= 0 ? parts[idx + 1] ?? null : null);

        if (found && d.progressMap?.[found.id]) {
          const prog = d.progressMap[found.id];
          setCompleted(Boolean(prog.completed));
          setInitialSeconds(prog.watchedSeconds || 0);
          setInitialEbookPage(prog.lastEbookPage || 1);
        } else {
          setCompleted(false);
          setInitialSeconds(0);
          setInitialEbookPage(1);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch("/api/course/video-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partId: params.partId }),
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setAccessError(d.error || "Access required to watch this part.");
          return;
        }
        if (d.playbackUrl) setPlaybackUrl(d.playbackUrl);
        if (d.watermarkLabel) setWatermarkLabel(d.watermarkLabel);
      })
      .catch(() => {});

    fetch(`/api/course/ebook-pages?partId=${encodeURIComponent(params.partId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setEbookPages(d?.pages || []);
      })
      .catch(() => {});

    fetch(`/api/course/notes?partId=${encodeURIComponent(params.partId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setNoteText(typeof d?.noteText === "string" ? d.noteText : "");
      })
      .catch(() => {});

    return () => cancelAnimationFrame(raf);
  }, [params.partId]);

  const markComplete = () => {
    if (!part) return;
    setCompleted(true);
    setCompletedMap((prev) => ({ ...prev, [part.id]: true }));
    fetch("/api/course/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partId: part.id, watchedPercent: 100, completed: true }),
    }).catch(() => {});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-8 text-sm text-muted">
        Loading lesson player...
      </div>
    );
  }

  if (!part) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <h1 className="font-serif text-2xl text-forest">Lesson Not Found</h1>
          <Link href="/course">
            <Button variant="primary">Back to Course</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/course"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-forest transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> All Chapters
            </Link>
            <span className="text-muted/40">|</span>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-muted hover:text-forest transition-colors"
            >
              Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {part.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
            {completed && <Badge variant="success">Completed</Badge>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Player Column */}
          <div className="lg:col-span-8 space-y-5">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest leading-tight">
              {part.title}
            </h1>

            {accessError ? (
              <Card className="p-8 text-center space-y-4 border-2 border-forest">
                <Lock className="h-10 w-10 text-terracotta mx-auto" />
                <h2 className="font-serif text-2xl text-forest">Paid Course Lesson</h2>
                <p className="text-sm text-muted">{accessError}</p>
                <Link href="/#buy">
                  <Button variant="primary">Enroll to Unlock Full Course</Button>
                </Link>
              </Card>
            ) : playbackUrl ? (
              <ProtectedVideoPlayer
                partId={part.id}
                playbackUrl={playbackUrl}
                watermarkLabel={watermarkLabel}
                initialSeconds={initialSeconds}
                onEnded={() => setVideoEnded(true)}
              />
            ) : (
              <Card className="p-8 text-center space-y-2">
                <p className="font-semibold text-forest">Preparing secure stream...</p>
                <p className="text-xs text-muted">
                  If Bunny Stream keys are not configured yet, add them in Admin / environment settings.
                </p>
              </Card>
            )}

            {!accessError && (
              <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant={videoEnded ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setShowEbook((v) => !v)}
                  >
                    <BookOpen className="h-4 w-4" />
                    {showEbook ? "Hide Slide E-Book" : `Read Slide E-Book (${ebookPages.length})`}
                  </Button>

                  <Button
                    variant={completed ? "teal" : "outline"}
                    size="sm"
                    onClick={markComplete}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {completed ? "Completed" : "Mark Complete"}
                  </Button>
                </div>

                {nextPart && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => router.push(`/course/${nextPart.id}`)}
                  >
                    Next Lesson <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </Card>
            )}

            {showEbook && (
              ebookPages.length > 0 ? (
                <SlideEbookViewer
                  pages={ebookPages}
                  watermarkLabel={watermarkLabel}
                  initialPage={initialEbookPage}
                  onPageChange={(page) => {
                    fetch("/api/course/progress", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ partId: part.id, lastEbookPage: page }),
                    }).catch(() => {});
                  }}
                />
              ) : (
                <Card className="p-6 text-center space-y-2">
                  <BookOpen className="h-7 w-7 text-muted mx-auto" />
                  <p className="font-semibold text-sm text-forest">Slide E-Book Not Uploaded Yet</p>
                  <p className="text-xs text-muted">
                    Upload the PDF slides for this part in Admin → Course &amp; E-Book to view them here.
                  </p>
                </Card>
              )
            )}

            {/* Watermarked PDF Notes, Written Paragraphs, Lesson MCQs, Flashcards & Links */}
            <LessonExtrasSection partId={part.id} canAccess={!accessError} />

            {/* Private Student Notes */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-lg font-bold text-forest">My Private Revision Notes</h2>
                  <p className="text-xs text-muted">Saved securely to your account for quick exam revision.</p>
                </div>
                {noteSaved && <span className="text-xs font-semibold text-peacock">{noteSaved}</span>}
              </div>
              <textarea
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write your personal memory hooks, dates, or key takeaways for this part..."
                className="w-full rounded-xl border border-forest/20 bg-cream p-3 text-sm text-ink focus:outline-none focus:border-forest"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const res = await fetch("/api/course/notes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ partId: part.id, noteText }),
                  });
                  setNoteSaved(res.ok ? "Saved!" : "Sign in to save notes");
                  setTimeout(() => setNoteSaved(""), 2200);
                }}
              >
                <Save className="h-3.5 w-3.5" /> Save Note
              </Button>
            </Card>
          </div>

          {/* Playlist Sidebar */}
          <Card className="lg:col-span-4 overflow-hidden lg:sticky lg:top-6">
            <div className="p-4 bg-forest text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListVideo className="h-4 w-4 text-gold" />
                <h2 className="font-serif text-base font-bold">Course Playlist</h2>
              </div>
              <span className="text-xs font-mono text-gold">
                {Object.values(completedMap).filter(Boolean).length}/{allParts.length} Done
              </span>
            </div>
            <div className="divide-y divide-forest/10 max-h-[560px] overflow-y-auto">
              {allParts.map((item, idx) => {
                const isCurrent = item.id === part.id;
                const isDone = !!completedMap[item.id];
                const isLocked = !item.isFreePreview && !hasPurchased;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => router.push(`/course/${item.id}`)}
                    className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isCurrent ? "bg-forest/10 border-l-4 border-terracotta" : "hover:bg-cream"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isLocked ? (
                        <Lock className="h-4 w-4 text-muted" />
                      ) : isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <PlayCircle className={`h-4 w-4 ${isCurrent ? "text-terracotta" : "text-forest/60"}`} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold leading-snug ${isCurrent ? "text-forest font-bold" : "text-ink"}`}>
                        {idx + 1}. {item.title}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">
                        {Math.round(item.durationSeconds / 60)} min • {item.ebookPagesCount} slides
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CoursePartPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted">Loading lesson...</div>}>
      <CoursePartPlayerInner />
    </Suspense>
  );
}
