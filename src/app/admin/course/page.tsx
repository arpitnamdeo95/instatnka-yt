"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Save, Plus, Trash2, CheckCircle2, Film } from "lucide-react";
import type { SingleCourseData, CoursePart } from "@/lib/course-data";
import { MultiContentUploader } from "@/components/admin/MultiContentUploader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminCoursePage() {
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState("");
  const [savingCourse, setSavingCourse] = useState(false);

  // Add Chapter state
  const [newChapterTitle, setNewChapterTitle] = useState("");
  // Add Part state per chapter
  const [addingPartChapterId, setAddingPartChapterId] = useState<string | null>(null);
  const [newPart, setNewPart] = useState({
    title: "",
    videoId: "",
    durationMins: 15,
    isFreePreview: false,
  });

  // Inline Part edits
  const [editingPartId, setEditingPartId] = useState<string | null>(null);
  const [partDraft, setPartDraft] = useState({
    title: "",
    videoId: "",
    durationMins: 15,
    isFreePreview: false,
  });

  const loadCourse = () => {
    setLoading(true);
    fetch("/api/admin/course")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCourse(d.course || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadCourse);
    return () => cancelAnimationFrame(raf);
  }, []);

  const flashMsg = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 3500);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    setSavingCourse(true);
    const res = await fetch("/api/admin/course", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: course.id,
        title: course.title,
        subtitle: course.subtitle,
        priceInr: course.priceInr,
        originalPriceInr: course.originalPriceInr,
        countdownEndAt: course.countdownEndAt,
        sequentialUnlock: course.sequentialUnlock,
      }),
    });
    const d = await res.json().catch(() => ({}));
    setSavingCourse(false);
    flashMsg(res.ok ? "Course settings saved to Supabase!" : d.error || "Failed to save settings.");
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !newChapterTitle.trim()) return;
    const res = await fetch("/api/admin/course", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "chapter",
        courseId: course.id,
        title: newChapterTitle.trim(),
        sortOrder: course.chapters.length + 1,
      }),
    });
    if (res.ok) {
      setNewChapterTitle("");
      flashMsg("Chapter added!");
      loadCourse();
    }
  };

  const handleAddPart = async (chapterId: string, currentPartsCount: number) => {
    if (!course || !newPart.title.trim()) return;
    const res = await fetch("/api/admin/course", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "part",
        courseId: course.id,
        chapterId,
        title: newPart.title.trim(),
        videoId: newPart.videoId.trim() || "bunny-video-id",
        durationSeconds: Math.max(60, Math.round(newPart.durationMins * 60)),
        isFreePreview: newPart.isFreePreview,
        sortOrder: currentPartsCount + 1,
      }),
    });
    if (res.ok) {
      setAddingPartChapterId(null);
      setNewPart({ title: "", videoId: "", durationMins: 15, isFreePreview: false });
      flashMsg("Lesson part added!");
      loadCourse();
    }
  };

  const startEditPart = (pt: CoursePart) => {
    setEditingPartId(pt.id);
    setPartDraft({
      title: pt.title,
      videoId: pt.videoId,
      durationMins: Math.max(1, Math.round(pt.durationSeconds / 60)),
      isFreePreview: pt.isFreePreview,
    });
  };

  const handleSavePart = async (partId: string) => {
    const res = await fetch("/api/admin/course", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "part",
        partId,
        title: partDraft.title,
        videoId: partDraft.videoId,
        durationSeconds: Math.max(60, Math.round(partDraft.durationMins * 60)),
        isFreePreview: partDraft.isFreePreview,
      }),
    });
    if (res.ok) {
      setEditingPartId(null);
      flashMsg("Lesson updated in database!");
      loadCourse();
    }
  };

  const handleDeletePart = async (partId: string) => {
    if (!window.confirm("Delete this lesson part permanently?")) return;
    const res = await fetch(`/api/admin/course?type=part&id=${encodeURIComponent(partId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      flashMsg("Lesson deleted.");
      loadCourse();
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#141B5E] dark:text-white">
            Course, Videos &amp; Multi-Format Content
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add chapters &amp; lessons, paste YouTube/Vimeo/Drive links, upload MP4/Audio files, PDFs, or Canva slide images.
          </p>
        </div>
        <Link href="/course">
          <Button variant="outline" size="sm">
            <Eye className="h-4 w-4" /> Preview as Student
          </Button>
        </Link>
      </div>

      {savedMsg && (
        <Card className="p-3.5 bg-emerald-500/10 border-emerald-500/30 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </Card>
      )}

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> and run <code>supabase/seed_single_course.sql</code> to edit live course records.
        </Card>
      )}

      {loading ? (
        <Card className="p-8 text-center text-sm text-muted">Loading course from Supabase...</Card>
      ) : !course ? (
        <Card className="p-8 text-center text-sm text-muted">
          No published course found in database. Run <code>supabase/seed_single_course.sql</code>.
        </Card>
      ) : (
        <>
          {/* Course Pricing & Metadata Form */}
          <Card className="p-6 space-y-5">
            <h2 className="font-serif text-lg font-bold text-forest">Course Details &amp; Pricing</h2>
            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">Course Title</label>
                  <input
                    type="text"
                    value={course.title}
                    onChange={(e) => setCourse({ ...course, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm font-semibold text-forest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={course.subtitle}
                    onChange={(e) => setCourse({ ...course, subtitle: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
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
                  <label className="block text-xs font-semibold text-muted mb-1">Offer Countdown End</label>
                  <input
                    type="datetime-local"
                    value={(course.countdownEndAt || "").slice(0, 16)}
                    onChange={(e) => setCourse({ ...course, countdownEndAt: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-xs text-forest"
                  />
                </div>
                <label className="flex items-center gap-2.5 h-10 px-3 rounded-xl border border-forest/15 bg-cream cursor-pointer">
                  <input
                    type="checkbox"
                    checked={course.sequentialUnlock}
                    onChange={(e) => setCourse({ ...course, sequentialUnlock: e.target.checked })}
                    className="h-4 w-4 accent-forest"
                  />
                  <span className="text-xs font-semibold text-forest">Sequential Unlock</span>
                </label>
              </div>

              <Button type="submit" variant="primary" size="md" isLoading={savingCourse}>
                <Save className="h-4 w-4" /> Save Course Settings
              </Button>
            </form>
          </Card>

          {/* Add New Chapter */}
          <Card className="p-5">
            <form onSubmit={handleAddChapter} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-muted mb-1">Add New Chapter</label>
                <input
                  type="text"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  placeholder="e.g., Chapter 2: Economy, Budget & International Summits"
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
                />
              </div>
              <Button type="submit" variant="outline" size="md">
                <Plus className="h-4 w-4" /> Add Chapter
              </Button>
            </form>
          </Card>

          {/* Chapters & Parts */}
          <div className="space-y-5">
            {course.chapters.map((ch) => (
              <Card key={ch.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/10 pb-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-forest">{ch.title}</h2>
                    <p className="text-xs text-muted">{ch.parts.length} lesson parts</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setAddingPartChapterId(addingPartChapterId === ch.id ? null : ch.id)
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Lesson Part
                  </Button>
                </div>

                {/* Add Part Inline Form */}
                {addingPartChapterId === ch.id && (
                  <div className="rounded-2xl border border-forest/20 bg-cream p-4 space-y-3">
                    <p className="text-xs font-bold text-forest uppercase font-mono">New Lesson Part</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Lesson Title"
                        value={newPart.title}
                        onChange={(e) => setNewPart({ ...newPart, title: e.target.value })}
                        className="h-9 px-3 rounded-lg border border-forest/20 bg-cream-2 text-sm text-ink"
                      />
                      <input
                        type="text"
                        placeholder="Bunny Stream Video GUID"
                        value={newPart.videoId}
                        onChange={(e) => setNewPart({ ...newPart, videoId: e.target.value })}
                        className="h-9 px-3 rounded-lg border border-forest/20 bg-cream-2 text-xs font-mono text-ink"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min={1}
                          value={newPart.durationMins}
                          onChange={(e) =>
                            setNewPart({ ...newPart, durationMins: Number(e.target.value) })
                          }
                          className="w-20 h-9 px-2.5 rounded-lg border border-forest/20 bg-cream-2 text-xs text-ink"
                        />
                        <span className="text-xs text-muted">mins</span>
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-forest cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newPart.isFreePreview}
                            onChange={(e) =>
                              setNewPart({ ...newPart, isFreePreview: e.target.checked })
                            }
                          />
                          Free
                        </label>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleAddPart(ch.id, ch.parts.length)}
                      >
                        Create Part
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAddingPartChapterId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {ch.parts.map((pt) => {
                    const isEditing = editingPartId === pt.id;
                    return (
                      <div
                        key={pt.id}
                        className="rounded-2xl border border-forest/15 bg-cream-2 p-4 space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[11px] text-muted mb-1">Lesson Title</label>
                                <input
                                  type="text"
                                  value={partDraft.title}
                                  onChange={(e) =>
                                    setPartDraft({ ...partDraft, title: e.target.value })
                                  }
                                  className="w-full h-9 px-3 rounded-lg border border-forest/20 bg-cream text-sm text-forest font-semibold"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-muted mb-1">
                                  Video Link (YouTube / Drive / MP4 / Bunny ID)
                                </label>
                                <input
                                  type="text"
                                  value={partDraft.videoId}
                                  onChange={(e) =>
                                    setPartDraft({ ...partDraft, videoId: e.target.value })
                                  }
                                  className="w-full h-9 px-3 rounded-lg border border-forest/20 bg-cream text-xs font-mono text-ink"
                                />
                              </div>
                              <div className="flex items-end gap-3">
                                <div>
                                  <label className="block text-[11px] text-muted mb-1">Mins</label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={partDraft.durationMins}
                                    onChange={(e) =>
                                      setPartDraft({
                                        ...partDraft,
                                        durationMins: Number(e.target.value),
                                      })
                                    }
                                    className="w-20 h-9 px-2.5 rounded-lg border border-forest/20 bg-cream text-xs text-ink"
                                  />
                                </div>
                                <label className="flex items-center gap-1.5 h-9 text-xs font-semibold text-forest cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={partDraft.isFreePreview}
                                    onChange={(e) =>
                                      setPartDraft({
                                        ...partDraft,
                                        isFreePreview: e.target.checked,
                                      })
                                    }
                                  />
                                  Free Preview
                                </label>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleSavePart(pt.id)}
                              >
                                <Save className="h-3.5 w-3.5" /> Save Part
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingPartId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold text-sm text-forest">{pt.title}</p>
                                {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                              </div>
                              <p className="text-xs font-mono text-muted flex items-center gap-2 mt-0.5">
                                <Film className="h-3.5 w-3.5 text-peacock" />
                                Video ID: {pt.videoId} • {Math.round(pt.durationSeconds / 60)} min •{" "}
                                {pt.ebookPagesCount} slides
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => startEditPart(pt)}
                              >
                                Edit Video / Title
                              </Button>
                              <button
                                type="button"
                                onClick={() => handleDeletePart(pt.id)}
                                className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                title="Delete part"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        )}
                        <MultiContentUploader
                          partId={pt.id}
                          currentVideoId={pt.videoId}
                          currentDurationSeconds={pt.durationSeconds}
                          currentTitle={pt.title}
                          isFreePreview={pt.isFreePreview}
                          onContentSaved={loadCourse}
                        />
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
