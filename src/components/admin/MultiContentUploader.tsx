"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { PdfToWebpUploader } from "@/components/admin/PdfToWebpUploader";
import { Button } from "@/components/ui/Button";

type UploadTab = "link" | "video" | "audio" | "pdf" | "images";

interface MultiContentUploaderProps {
  partId: string;
  currentVideoId: string;
  currentDurationSeconds: number;
  currentTitle: string;
  isFreePreview: boolean;
  onContentSaved: () => void;
}

function detectSourceBadge(url: string): string {
  const v = url.trim();
  if (!v || v === "bunny-video-id" || v.startsWith("demo-")) return "Sample placeholder";
  if (v.includes("youtube.com") || v.includes("youtu.be")) return "YouTube Video Ready";
  if (v.includes("vimeo.com")) return "Vimeo Video Ready";
  if (v.includes("drive.google.com")) return "Google Drive Video Ready";
  if (/\.(mp3|wav|m4a|ogg)(\?|$)/i.test(v)) return "Audio Lesson Ready";
  if (v.startsWith("http")) return "Uploaded Video Ready";
  return "Bunny Stream Video ID";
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
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatus({ type, text });
    if (type === "ok") {
      setTimeout(() => setStatus(null), 4000);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoLink.trim()) {
      showStatus("err", "Please paste a YouTube, Vimeo, Google Drive, or MP4 video link.");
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
        showStatus("ok", "Video link saved! Students can watch this real video now.");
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

      const res = await fetch("/api/admin/media-upload", {
        method: "POST",
        body: fd,
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setVideoLink(d.url || "");
        showStatus(
          "ok",
          `${kind === "audio" ? "Audio" : "Video"} uploaded ("${file.name}") and linked to this lesson!`
        );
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

      const res = await fetch("/api/admin/media-upload", {
        method: "POST",
        body: fd,
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        showStatus(
          "ok",
          `Uploaded ${d.pagesUploaded} slide images! Students can swipe them as a mobile Slide E-Book.`
        );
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

  const sourceBadge = detectSourceBadge(currentVideoId);

  return (
    <div className="rounded-2xl border border-violet-200/80 dark:border-white/10 bg-[#FAF9FE] dark:bg-white/[0.03] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-600/10 text-violet-700 dark:text-violet-300 px-2.5 py-0.5 font-bold">
            {sourceBadge}
          </span>
          <span className="text-slate-500 hidden sm:inline">
            Add YouTube / Vimeo / Drive link, MP4 video, Audio, PDF, or Slide Images
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
            open
              ? "bg-[#6D28D9] text-white"
              : "bg-white dark:bg-white/10 border border-violet-300 dark:border-white/15 text-violet-700 dark:text-violet-200 hover:bg-violet-600 hover:text-white"
          }`}
        >
          <UploadCloud className="h-3.5 w-3.5" />
          {open ? "Close Uploader" : "Upload Content"}
        </button>
      </div>

      {open && (
        <div className="space-y-3 pt-2 border-t border-black/[0.06] dark:border-white/10">
          {/* 5 Simple Content Type Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "link", label: "YouTube / Drive Link", icon: Link2 },
                { id: "video", label: "Upload Video (MP4)", icon: Film },
                { id: "audio", label: "Upload Audio (MP3)", icon: Headphones },
                { id: "pdf", label: "Upload PDF E-Book", icon: FileText },
                { id: "images", label: "Upload Slide Images", icon: Images },
              ] as {
                id: UploadTab;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map((t) => {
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

          {/* TAB 1: PASTE YOUTUBE / VIMEO / GOOGLE DRIVE / DIRECT LINK */}
          {tab === "link" && (
            <form onSubmit={handleSaveLink} className="space-y-2.5">
              <p className="text-xs text-slate-500">
                Paste any <strong>YouTube (Unlisted or Public)</strong>, <strong>Vimeo</strong>,{" "}
                <strong>Google Drive</strong>, or <strong>Direct MP4</strong> link — or a Bunny Stream ID:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://drive.google.com/file/d/..."
                  className="flex-1 h-10 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-mono text-[#141B5E] dark:text-white"
                />
                <Button type="submit" variant="primary" size="sm" isLoading={busy}>
                  <Save className="h-3.5 w-3.5" /> Save Video Link
                </Button>
              </div>
              {videoLink.trim() && (
                <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  Detected: {detectSourceBadge(videoLink)}
                </p>
              )}
            </form>
          )}

          {/* TAB 2: UPLOAD VIDEO FILE (MP4 / WebM) */}
          {tab === "video" && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Upload a video file (<code>.mp4</code> or <code>.webm</code>) directly from your computer to Supabase Storage:
              </p>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500 transition-colors">
                <Film className="h-6 w-6 text-violet-600 mb-1.5" />
                <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                  {busy ? "Uploading video... please wait" : "Click to choose an MP4 / WebM video"}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  Tip: For very large videos (50MB+), pasting an Unlisted YouTube or Google Drive link is faster.
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  disabled={busy}
                  onChange={(e) => handleMediaFileUpload(e, "video")}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* TAB 3: UPLOAD AUDIO LESSON (MP3 / M4A / WAV) */}
          {tab === "audio" && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Upload an audio revision class (<code>.mp3</code>, <code>.m4a</code>, or{" "}
                <code>.wav</code>) — students get a built-in Audio Revision Player:
              </p>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500 transition-colors">
                <Headphones className="h-6 w-6 text-violet-600 mb-1.5" />
                <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                  {busy ? "Uploading audio... please wait" : "Click to choose an MP3 / M4A audio file"}
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  disabled={busy}
                  onChange={(e) => handleMediaFileUpload(e, "audio")}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* TAB 4: UPLOAD PDF AS MOBILE SLIDES */}
          {tab === "pdf" && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500">
                Upload any PDF notes — we automatically convert every page into fast, swipeable mobile slides:
              </p>
              <PdfToWebpUploader partId={partId} />
            </div>
          )}

          {/* TAB 5: UPLOAD MULTIPLE SLIDE IMAGES (JPG / PNG / WebP) */}
          {tab === "images" && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Exported slides from Canva or PowerPoint as images? Select all slide images (
                <code>.jpg</code>, <code>.png</code>, <code>.webp</code>) at once:
              </p>
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] p-5 text-center cursor-pointer hover:border-violet-500 transition-colors">
                <Images className="h-6 w-6 text-violet-600 mb-1.5" />
                <span className="text-xs font-bold text-[#141B5E] dark:text-white">
                  {busy
                    ? "Uploading slide images..."
                    : "Click to select multiple slide images (JPG / PNG / WebP)"}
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
