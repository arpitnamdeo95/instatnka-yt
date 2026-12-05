"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Save } from "lucide-react";
import type { SingleCourseData } from "@/lib/course-data";
import { PdfToWebpUploader } from "@/components/admin/PdfToWebpUploader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminCoursePage() {
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/course")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCourse(d.course || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    setSavedMsg("");
    const res = await fetch("/api/admin/course", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: course.id,
        priceInr: course.priceInr,
        originalPriceInr: course.originalPriceInr,
        countdownEndAt: course.countdownEndAt,
        sequentialUnlock: course.sequentialUnlock,
      }),
    });
    setSavedMsg(res.ok ? "Saved to database!" : "Failed to save (check admin session).");
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Course, Chapters, Parts &amp; E-Book
          </h1>
          <p className="text-sm text-muted">
            Manage live course pricing, real countdown end date, Bunny Stream video IDs, and WebP e-books.
          </p>
        </div>
        <Link href="/course">
          <Button variant="outline">
            <Eye className="h-4 w-4" /> Preview as Student
          </Button>
        </Link>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> and run <code>supabase/seed_single_course.sql</code> to edit live course records.
        </Card>
      )}

      {loading ? (
        <Card className="p-8 text-center text-sm text-muted">Loading course from database...</Card>
      ) : !course ? (
        <Card className="p-8 text-center text-sm text-muted">
          No published course found in database. Run <code>supabase/seed_single_course.sql</code>.
        </Card>
      ) : (
        <>
          <Card className="p-6">
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  value={course.priceInr}
                  onChange={(e) => setCourse({ ...course, priceInr: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm font-bold text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Original Price (₹)</label>
                <input
                  type="number"
                  value={course.originalPriceInr}
                  onChange={(e) => setCourse({ ...course, originalPriceInr: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm font-bold text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Countdown End Date</label>
                <input
                  type="datetime-local"
                  value={(course.countdownEndAt || "").slice(0, 16)}
                  onChange={(e) => setCourse({ ...course, countdownEndAt: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-xs text-forest"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                <Save className="h-4 w-4" /> Save Settings
              </Button>
            </form>
            {savedMsg && <p className="mt-2 text-xs font-semibold text-peacock">{savedMsg}</p>}
          </Card>

          <div className="space-y-4">
            {course.chapters.map((ch) => (
              <Card key={ch.id} className="p-5 space-y-4">
                <h2 className="font-serif text-xl text-forest">{ch.title}</h2>
                <div className="space-y-3">
                  {ch.parts.map((pt) => (
                    <div key={pt.id} className="rounded-xl border border-forest/15 bg-cream-2 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-forest">{pt.title}</p>
                          <p className="text-xs font-mono text-muted">
                            Video ID: {pt.videoId} • {Math.round(pt.durationSeconds / 60)} min
                          </p>
                        </div>
                        {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                      </div>
                      <PdfToWebpUploader partId={pt.id} />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
