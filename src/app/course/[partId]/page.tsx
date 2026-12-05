"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lock } from "lucide-react";
import type { CoursePart } from "@/lib/course-data";
import { ProtectedVideoPlayer } from "@/components/course/ProtectedVideoPlayer";
import {
  SlideEbookViewer,
  type EbookPageItem,
} from "@/components/course/SlideEbookViewer";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function CoursePartPlayerInner() {
  const params = useParams<{ partId: string }>();
  const router = useRouter();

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
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        const allParts: CoursePart[] = (d.course?.chapters || []).flatMap(
          (c: { parts: CoursePart[] }) => c.parts
        );
        const idx = allParts.findIndex((p) => p.id === params.partId);
        const found = idx >= 0 ? allParts[idx] : allParts[0] || null;
        setPart(found);
        setNextPart(idx >= 0 ? allParts[idx + 1] ?? null : null);

        if (found && d.progressMap?.[found.id]) {
          const prog = d.progressMap[found.id];
          setCompleted(Boolean(prog.completed));
          setInitialSeconds(prog.watchedSeconds || 0);
          setInitialEbookPage(prog.lastEbookPage || 1);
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
        if (d?.pages) setEbookPages(d.pages);
      })
      .catch(() => {});

    fetch(`/api/course/notes?partId=${encodeURIComponent(params.partId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.noteText === "string") setNoteText(d.noteText);
      })
      .catch(() => {});
  }, [params.partId]);

  const markComplete = () => {
    if (!part) return;
    setCompleted(true);
    fetch("/api/course/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partId: part.id, watchedPercent: 100, completed: true }),
    }).catch(() => {});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-8 text-sm text-muted">
        Loading lesson...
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
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/course"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-forest"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Chapters
          </Link>
          <div className="flex items-center gap-2">
            {part.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
            {completed && <Badge variant="success">Completed</Badge>}
          </div>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl text-forest">{part.title}</h1>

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
        ) : null}

        {!accessError && (
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant={videoEnded ? "primary" : "outline"}
                size="sm"
                onClick={() => setShowEbook((v) => !v)}
              >
                <BookOpen className="h-4 w-4" />
                {showEbook ? "Hide E-Book" : "Read the e-book for this part"}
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
                Next Part <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </Card>
        )}

        {showEbook && ebookPages.length > 0 && (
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
        )}

        {/* Private Student Notes */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg text-forest">My Private Notes</h2>
            {noteSaved && <span className="text-xs font-semibold text-peacock">{noteSaved}</span>}
          </div>
          <textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write your personal memory hooks or revision notes for this part..."
            className="w-full rounded-xl border border-forest/20 bg-cream p-3 text-sm text-ink"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await fetch("/api/course/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ partId: part.id, noteText }),
              });
              setNoteSaved("Saved!");
              setTimeout(() => setNoteSaved(""), 2000);
            }}
          >
            Save Note
          </Button>
        </Card>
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
