"use client";

import React, { useEffect, useState } from "react";
import {
  Link2,
  Film,
  Headphones,
  FileText,
  Images,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  Save,
  AlignLeft,
  HelpCircle,
  Layers,
  ExternalLink,
  Plus,
  Trash2,
  FileSpreadsheet,
} from "lucide-react";
import { PdfToWebpUploader } from "@/components/admin/PdfToWebpUploader";
import { BulkCsvPanel } from "@/components/admin/BulkCsvPanel";
import { Button } from "@/components/ui/Button";

type UploadTab =
  | "link"
  | "video"
  | "audio"
  | "notes"
  | "mcqs"
  | "flashcards"
  | "resources"
  | "pdf"
  | "images";

interface LessonMcq {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LessonFlashcard {
  id: string;
  front: string;
  back: string;
  hook: string;
}

interface LessonLink {
  id: string;
  label: string;
  url: string;
}

interface MultiContentUploaderProps {
  partId: string;
  currentVideoId: string;
  currentDurationSeconds: number;
  currentTitle: string;
  isFreePreview: boolean;
  onContentSaved: () => void;
}

const MONTHS = [
  "",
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
];

const TOPICS = [
  "",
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
];

function detectSourceBadge(url: string): string {
  const v = url.trim();
  if (!v || v === "bunny-video-id" || v.startsWith("demo-")) return "No video added yet";
  if (v.includes("youtube.com") || v.includes("youtu.be")) return "YouTube Video";
  if (v.includes("vimeo.com")) return "Vimeo Video";
  if (v.includes("drive.google.com")) return "Google Drive Video";
  if (/\.(mp3|wav|m4a|ogg)(\?|$)/i.test(v)) return "Audio Lesson";
  if (v.startsWith("http")) return "Uploaded Video";
  return "Bunny Stream ID";
}

export function MultiContentUploader({
  partId,
  currentVideoId,
  currentDurationSeconds,
  currentTitle,
  isFreePreview,
  onContentSaved,
}: MultiContentUploaderProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<UploadTab>("link");
  const [videoLink, setVideoLink] = useState(
    currentVideoId === "bunny-video-id" || currentVideoId.startsWith("demo-")
      ? ""
      : currentVideoId
  );

  // Rich lesson content state (paragraphs, tags, mcqs, flashcards, links)
  const [loadedRich, setLoadedRich] = useState(false);
  const [monthTag, setMonthTag] = useState("");
  const [topicTag, setTopicTag] = useState("");
  const [paragraphs, setParagraphs] = useState("");
  const [mcqs, setMcqs] = useState<LessonMcq[]>([]);
  const [flashcards, setFlashcards] = useState<LessonFlashcard[]>([]);
  const [links, setLinks] = useState<LessonLink[]>([]);

  // Draft inputs for adding MCQ / Flashcard / Resource Link
  const [mcqQ, setMcqQ] = useState("");
  const [mcqOpts, setMcqOpts] = useState(["", "", "", ""]);
  const [mcqCorrect, setMcqCorrect] = useState(0);
  const [mcqExp, setMcqExp] = useState("");

  const [fcFront, setFcFront] = useState("");
  const [fcBack, setFcBack] = useState("");
  const [fcHook, setFcHook] = useState("");

  const [resLabel, setResLabel] = useState("");
  const [resUrl, setResUrl] = useState("");

  const [busy, setBusy] = useState(false);
  const [bulkMcqOpen, setBulkMcqOpen] = useState(false);
  const [bulkFcOpen, setBulkFcOpen] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!open || loadedRich) return;
    fetch(`/api/admin/lesson-content?partId=${encodeURIComponent(partId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const c = d?.content;
        if (c) {
          setMonthTag(c.monthTag || "");
          setTopicTag(c.topicTag || "");
          setParagraphs(c.paragraphs || "");
          setMcqs(Array.isArray(c.mcqs) ? c.mcqs : []);
          setFlashcards(Array.isArray(c.flashcards) ? c.flashcards : []);
          setLinks(Array.isArray(c.links) ? c.links : []);
        }
        setLoadedRich(true);
      })
      .catch(() => setLoadedRich(true));
  }, [open, loadedRich, partId]);

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatus({ type, text });
    if (type === "ok") {
      setTimeout(() => setStatus(null), 4000);
    }
  };

  const persistRichContent = async (
    overrides?: Partial<{
      monthTag: string;
      topicTag: string;
      paragraphs: string;
      mcqs: LessonMcq[];
      flashcards: LessonFlashcard[];
      links: LessonLink[];
    }>,
    successMsg = "Lesson content saved!"
  ) => {
    setBusy(true);
    setStatus(null);
    try {
      const payload = {
        partId,
        monthTag: overrides?.monthTag ?? monthTag,
        topicTag: overrides?.topicTag ?? topicTag,
        paragraphs: overrides?.paragraphs ?? paragraphs,
        mcqs: overrides?.mcqs ?? mcqs,
        flashcards: overrides?.flashcards ?? flashcards,
        links: overrides?.links ?? links,
      };
      const res = await fetch("/api/admin/lesson-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        showStatus("ok", successMsg);
        onContentSaved();
      } else {
        showStatus("err", d.error || "Could not save content.");
      }
    } catch {
      showStatus("err", "Network error saving content.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoLink.trim()) {
      showStatus("err", "Please paste a YouTube, Vimeo, Google Drive, or MP4 link.");
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/course", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "part",
          partId,
          title: currentTitle,
          videoId: videoLink.trim(),
          durationSeconds: currentDurationSeconds,
          isFreePreview,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        showStatus("ok", "Video link saved! Students can watch this real video right now.");
        onContentSaved();
      } else {
        showStatus("err", d.error || "Could not save video link.");
      }
    } catch {
      showStatus("err", "Network error saving link.");
    } finally {
      setBusy(false);
    }
  };

  const handleMediaFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "video" | "audio"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("partId", partId);
      fd.append("kind", kind);
      fd.append("file", file);
      const res = await fetch("/api/admin/media-upload", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setVideoLink(d.url || "");
        showStatus("ok", `${kind === "audio" ? "Audio" : "Video"} uploaded and linked!`);
        onContentSaved();
      } else {
        showStatus("err", d.error || "File upload failed.");
      }
    } catch {
      showStatus("err", "Network error during upload.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleSlideImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBusy(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("partId", partId);
      fd.append("kind", "slides");
      files.forEach((f) => fd.append("files", f));
      const res = await fetch("/api/admin/media-upload", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        showStatus("ok", `Uploaded ${d.pagesUploaded} mobile slides!`);
        onContentSaved();
      } else {
        showStatus("err", d.error || "Could not upload slide images.");
      }
    } catch {
      showStatus("err", "Network error uploading slide images.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const handleAddMcq = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedOpts = mcqOpts.map((o) => o.trim()).filter(Boolean);
    if (!mcqQ.trim() || cleanedOpts.length < 2) {
      showStatus("err", "Enter a question and at least 2 answer options.");
      return;
    }
    const next = [
      ...mcqs,
      {
        id: `q_${Date.now()}`,
        question: mcqQ.trim(),
        options: cleanedOpts,
        correctIndex: Math.min(mcqCorrect, cleanedOpts.length - 1),
        explanation: mcqExp.trim(),
      },
    ];
    setMcqs(next);
    setMcqQ("");
    setMcqOpts(["", "", "", ""]);
    setMcqCorrect(0);
    setMcqExp("");
    await persistRichContent({ mcqs: next }, "MCQ added to this lesson!");
  };

  const handleAddFlashcard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcFront.trim() || !fcBack.trim()) {
      showStatus("err", "Enter both Front and Back text for the flashcard.");
      return;
    }
    const next = [
      ...flashcards,
      { id: `fc_${Date.now()}`, front: fcFront.trim(), back: fcBack.trim(), hook: fcHook.trim() },
    ];
    setFlashcards(next);
    setFcFront("");
    setFcBack("");
    setFcHook("");
    await persistRichContent({ flashcards: next }, "Flashcard added to this lesson!");
  };

  const handleAddResourceLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resLabel.trim() || !resUrl.trim()) {
      showStatus("err", "Enter a link title and valid URL (https://...).");
      return;
    }
    const next = [...links, { id: `lk_${Date.now()}`, label: resLabel.trim(), url: resUrl.trim() }];
    setLinks(next);
    setResLabel("");
    setResUrl("");
    await persistRichContent({ links: next }, "Link attached to this lesson!");
  };

  const tabs: {
    id: UploadTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "link", label: "Video Link", icon: Link2 },
    { id: "notes", label: "Notes & Tags", icon: AlignLeft },
    { id: "mcqs", label: `MCQs (${mcqs.length})`, icon: HelpCircle },
    { id: "flashcards", label: `Flashcards (${flashcards.length})`, icon: Layers },
    { id: "resources", label: `Links (${links.length})`, icon: ExternalLink },
    { id: "video", label: "Upload MP4", icon: Film },
    { id: "audio", label: "Upload Audio", icon: Headphones },
    { id: "pdf", label: "PDF Slides", icon: FileText },
    { id: "images", label: "Slide Images", icon: Images },
  ];

  return (
    <div className="rounded-2xl border border-violet-200/80 dark:border-white/10 bg-[#FAF9FE] dark:bg-white/[0.03] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-600/10 text-violet-700 dark:text-violet-300 px-2.5 py-0.5 font-bold">
            {detectSourceBadge(currentVideoId)}
          </span>
          <span className="text-slate-500">
            Add Video, Notes/Paragraphs, MCQs, Flashcards, Links, PDF, or Slides
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
            open
              ? "bg-[#6D28D9] text-white"
              : "bg-white dark:bg-white/10 border border-violet-300 dark:border-white/15 text-violet-700 dark:text-violet-200 hover:bg-violet-600 hover:text-white"
          }`}
        >
          <UploadCloud className="h-3.5 w-3.5" />
          {open ? "Close Content Builder" : "Add / Edit Content"}
        </button>
      </div>

      {open && (
        <div className="space-y-4 pt-3 border-t border-black/[0.06] dark:border-white/10">
          {/* 9 Friendly Content Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setStatus(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#6D28D9] text-white shadow-xs"
                      : "bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10 hover:border-violet-400"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {status && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                status.type === "ok"
                  ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 text-emerald-800 dark:text-emerald-200"
                  : "bg-rose-50 dark:bg-rose-500/15 border-rose-300 text-rose-800 dark:text-rose-200"
              }`}
            >
              {status.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          {/* TAB 1: VIDEO LINK */}
          {tab === "link" && (
            <form onSubmit={handleSaveLink} className="space-y-2.5">
              <p className="text-xs text-slate-500">
                Paste any <strong>YouTube</strong>, <strong>Vimeo</strong>,{" "}
                <strong>Google Drive</strong>, or <strong>Direct MP4</strong> link (or Bunny Video ID):
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="flex-1 h-10 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-mono text-[#141B5E] dark:text-white"
                />
                <Button type="submit" variant="primary" size="sm" isLoading={busy}>
                  <Save className="h-3.5 w-3.5" /> Save Video Link
                </Button>
              </div>
            </form>
          )}

          {/* TAB 2: WRITTEN NOTES / PARAGRAPHS + MONTH & TOPIC TAGS */}
          {tab === "notes" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Month Filter Tag (for Student Filters)
                  </label>
                  <select
                    value={monthTag}
                    onChange={(e) => setMonthTag(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-semibold text-[#141B5E] dark:text-white"
                  >
                    {MONTHS.map((m) => (
                      <option key={m || "none"} value={m}>
                        {m || "Select Month (Optional)"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Topic Filter Tag (Appointments, Awards, Sports...)
                  </label>
                  <select
                    value={topicTag}
                    onChange={(e) => setTopicTag(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-semibold text-[#141B5E] dark:text-white"
                  >
                    {TOPICS.map((t) => (
                      <option key={t || "none"} value={t}>
                        {t || "Select Topic (Optional)"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Lesson Study Notes &amp; Paragraphs (also auto-generates student&apos;s Watermarked PDF!)
                </label>
                <textarea
                  rows={5}
                  value={paragraphs}
                  onChange={(e) => setParagraphs(e.target.value)}
                  placeholder="Write clear bullet points, dates, schemes, or full study paragraphs here..."
                  className="w-full rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-3 text-sm text-[#181A1F] dark:text-white"
                />
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={busy}
                onClick={() => persistRichContent(undefined, "Notes & Month/Topic tags saved!")}
              >
                <Save className="h-3.5 w-3.5" /> Save Notes &amp; Tags
              </Button>
            </div>
          )}

          {/* TAB 3: ADD MCQS TO THIS LESSON */}
          {tab === "mcqs" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#141B5E] dark:text-white">
                  Lesson MCQs ({mcqs.length})
                </p>
                <button
                  type="button"
                  onClick={() => setBulkMcqOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 dark:border-violet-500/40 bg-violet-50 dark:bg-violet-500/15 px-3 h-8 text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> {bulkMcqOpen ? "Hide Bulk CSV" : "Bulk CSV Import"}
                </button>
              </div>
              {bulkMcqOpen && (
                <BulkCsvPanel
                  mode="mcq"
                  partId={partId}
                  title="Bulk Import MCQs into This Lesson"
                  onClose={() => setBulkMcqOpen(false)}
                  onImported={(count) => {
                    setBulkMcqOpen(false);
                    setLoadedRich(false);
                    showStatus("ok", `Imported ${count} MCQs into this lesson!`);
                    onContentSaved();
                  }}
                />
              )}
              <form onSubmit={handleAddMcq} className="space-y-2.5 bg-white dark:bg-[#0E0B1A] p-4 rounded-xl border border-black/10 dark:border-white/10">
                <p className="text-xs font-bold text-[#141B5E] dark:text-white">Add a New MCQ</p>
                <input
                  type="text"
                  required
                  value={mcqQ}
                  onChange={(e) => setMcqQ(e.target.value)}
                  placeholder="Question (e.g., Who won the 2026 Padma Vibhushan for Science?)"
                  className="w-full h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {mcqOpts.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      required={idx < 2}
                      value={opt}
                      onChange={(e) => {
                        const copy = [...mcqOpts];
                        copy[idx] = e.target.value;
                        setMcqOpts(copy);
                      }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={mcqCorrect}
                    onChange={(e) => setMcqCorrect(Number(e.target.value))}
                    className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs font-bold"
                  >
                    <option value={0}>Correct Answer: Option A</option>
                    <option value={1}>Correct Answer: Option B</option>
                    <option value={2}>Correct Answer: Option C</option>
                    <option value={3}>Correct Answer: Option D</option>
                  </select>
                  <input
                    type="text"
                    value={mcqExp}
                    onChange={(e) => setMcqExp(e.target.value)}
                    placeholder="Short explanation (optional)"
                    className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                  />
                </div>
                <Button type="submit" variant="primary" size="sm" isLoading={busy}>
                  <Plus className="h-3.5 w-3.5" /> Add MCQ to Lesson
                </Button>
              </form>

              {mcqs.length > 0 && (
                <div className="space-y-2">
                  {mcqs.map((m, i) => (
                    <div
                      key={m.id}
                      className="flex items-start justify-between gap-2 rounded-xl bg-white dark:bg-[#0E0B1A] border border-black/10 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#141B5E] dark:text-white">
                          Q{i + 1}. {m.question}
                        </p>
                        <p className="text-emerald-600 mt-0.5">
                          Answer: {m.options[m.correctIndex]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = mcqs.filter((x) => x.id !== m.id);
                          setMcqs(next);
                          persistRichContent({ mcqs: next }, "MCQ removed.");
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADD FLASHCARDS TO THIS LESSON */}
          {tab === "flashcards" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#141B5E] dark:text-white">
                  Lesson Flashcards ({flashcards.length})
                </p>
                <button
                  type="button"
                  onClick={() => setBulkFcOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 dark:border-violet-500/40 bg-violet-50 dark:bg-violet-500/15 px-3 h-8 text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> {bulkFcOpen ? "Hide Bulk CSV" : "Bulk CSV Import"}
                </button>
              </div>
              {bulkFcOpen && (
                <BulkCsvPanel
                  mode="flashcards"
                  partId={partId}
                  title="Bulk Import Flashcards into This Lesson"
                  onClose={() => setBulkFcOpen(false)}
                  onImported={(count) => {
                    setBulkFcOpen(false);
                    setLoadedRich(false);
                    showStatus("ok", `Imported ${count} flashcards into this lesson!`);
                    onContentSaved();
                  }}
                />
              )}
              <form onSubmit={handleAddFlashcard} className="space-y-2.5 bg-white dark:bg-[#0E0B1A] p-4 rounded-xl border border-black/10 dark:border-white/10">
                <p className="text-xs font-bold text-[#141B5E] dark:text-white">
                  Add a New Flip Flashcard
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={fcFront}
                    onChange={(e) => setFcFront(e.target.value)}
                    placeholder="Front (e.g., Article 324)"
                    className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={fcBack}
                    onChange={(e) => setFcBack(e.target.value)}
                    placeholder="Back Answer (e.g., Election Commission of India)"
                    className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={fcHook}
                  onChange={(e) => setFcHook(e.target.value)}
                  placeholder="Memory Hook (optional, e.g., 3-2-4 = 3 Commissioners, 24x7 Fair Polls)"
                  className="w-full h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF9FE] dark:bg-white/5 text-xs"
                />
                <Button type="submit" variant="primary" size="sm" isLoading={busy}>
                  <Plus className="h-3.5 w-3.5" /> Add Flashcard
                </Button>
              </form>

              {flashcards.length > 0 && (
                <div className="space-y-2">
                  {flashcards.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start justify-between gap-2 rounded-xl bg-white dark:bg-[#0E0B1A] border border-black/10 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#141B5E] dark:text-white">
                          {f.front} → {f.back}
                        </p>
                        {f.hook && <p className="text-violet-600 mt-0.5">Hook: {f.hook}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = flashcards.filter((x) => x.id !== f.id);
                          setFlashcards(next);
                          persistRichContent({ flashcards: next }, "Flashcard removed.");
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: ATTACH USEFUL LINKS */}
          {tab === "resources" && (
            <div className="space-y-3">
              <form onSubmit={handleAddResourceLink} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  value={resLabel}
                  onChange={(e) => setResLabel(e.target.value)}
                  placeholder="Link Title (e.g., Official PIB Press Release)"
                  className="h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs sm:w-56"
                />
                <input
                  type="url"
                  required
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 h-9 px-3 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-mono"
                />
                <Button type="submit" variant="primary" size="sm" isLoading={busy}>
                  <Plus className="h-3.5 w-3.5" /> Add Link
                </Button>
              </form>

              {links.length > 0 && (
                <div className="space-y-1.5">
                  {links.map((lk) => (
                    <div
                      key={lk.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#0E0B1A] border border-black/10 px-3 py-2 text-xs"
                    >
                      <a
                        href={lk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#2563EB] hover:underline truncate"
                      >
                        {lk.label} ({lk.url})
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const next = links.filter((x) => x.id !== lk.id);
                          setLinks(next);
                          persistRichContent({ links: next }, "Link removed.");
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: UPLOAD MP4 */}
          {tab === "video" && (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500">
              <Film className="h-6 w-6 text-violet-600 mb-1.5" />
              <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                {busy ? "Uploading video..." : "Click to upload MP4 / WebM video (max 50MB)"}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm"
                disabled={busy}
                onChange={(e) => handleMediaFileUpload(e, "video")}
                className="hidden"
              />
            </label>
          )}

          {/* TAB 7: UPLOAD AUDIO */}
          {tab === "audio" && (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500">
              <Headphones className="h-6 w-6 text-violet-600 mb-1.5" />
              <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                {busy ? "Uploading audio..." : "Click to upload MP3 / M4A audio lesson"}
              </span>
              <input
                type="file"
                accept="audio/*"
                disabled={busy}
                onChange={(e) => handleMediaFileUpload(e, "audio")}
                className="hidden"
              />
            </label>
          )}

          {/* TAB 8: PDF SLIDES */}
          {tab === "pdf" && <PdfToWebpUploader partId={partId} />}

          {/* TAB 9: SLIDE IMAGES */}
          {tab === "images" && (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500">
              <Images className="h-6 w-6 text-violet-600 mb-1.5" />
              <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                {busy ? "Uploading slide images..." : "Select multiple slide images (JPG / PNG / WebP)"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={busy}
                onChange={handleSlideImagesUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}
