"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CloudRain,
  Copy,
  ExternalLink,
  HelpCircle,
  Layers,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from "lucide-react";
import {
  DEFAULT_MICRO_PACKS,
  type MicroFlashcard,
  type MicroQuizQuestion,
  type MicroSlide,
  type MicroTopicPack,
  type MicroWordRainItem,
  type SlideVisualType,
} from "@/lib/micro-packs";
import { speakText, stopSpeaking } from "@/lib/voice-assistant";

type EditorTab = "details" | "slides" | "flashcards" | "word-rain" | "quiz";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "new-pack";
}

export default function AdminMicroPacksPage() {
  const [packs, setPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_MICRO_PACKS[0].id);
  const [tab, setTab] = useState<EditorTab>("details");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [bulkCardsText, setBulkCardsText] = useState("");
  const [showBulkCards, setShowBulkCards] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/micro-packs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && Array.isArray(d?.packs) && d.packs.length > 0) {
          setPacks(d.packs);
          setSelectedId(d.packs[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      stopSpeaking();
    };
  }, []);

  const selected = packs.find((p) => p.id === selectedId) || packs[0] || null;
  const [ttsVoice, setTtsVoice] = useState<"en-IN-NeerjaNeural" | "en-IN-PrabhatNeural">(
    "en-IN-NeerjaNeural"
  );
  const [generatingSlideId, setGeneratingSlideId] = useState<string | null>(null);

  const handleGenerateSlideVoice = async (slide: MicroSlide) => {
    if (!selected) return;
    if (!slide.narrationScript.trim()) {
      setStatusMsg({ type: "err", text: "Please enter a Voice Narration Script first." });
      return;
    }
    setGeneratingSlideId(slide.id);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: slide.narrationScript,
          voice: ttsVoice,
          packSlug: selected.slug,
          slideId: slide.id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioUrl) {
        setStatusMsg({ type: "err", text: data.error || "Could not generate neural voice MP3." });
        return;
      }
      updateSelected((p) => ({
        ...p,
        slides: p.slides.map((s) =>
          s.id === slide.id ? { ...s, audioUrl: data.audioUrl } : s
        ),
      }));
      setStatusMsg({
        type: "ok",
        text: `Generated Indian Neural MP3 (${ttsVoice.includes("Prabhat") ? "Prabhat" : "Neerja"}). Click "Save All Packs" to publish!`,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error while generating voice MP3." });
    } finally {
      setGeneratingSlideId(null);
    }
  };

  const updateSelected = (updater: (pack: MicroTopicPack) => MicroTopicPack) => {
    if (!selected) return;
    setPacks((prev) => prev.map((p) => (p.id === selected.id ? updater(p) : p)));
  };

  const handleCreatePack = () => {
    const id = makeId("pack");
    const num = packs.length + 1;
    const created: MicroTopicPack = {
      id,
      slug: `micro-topic-${num}`,
      breadcrumb: `General GK › New Subject › Micro-topic ${num}`,
      title: `New Micro-Topic Pack ${num}`,
      subject: "General Knowledge",
      estimatedMinutes: 8,
      accentColor: "#EC135F",
      published: true,
      isFreePreview: true,
      sortOrder: num,
      footnote: "",
      slides: [
        {
          id: makeId("s"),
          heading: "Introduction & Key Facts",
          bullets: ["Add **highlighted keywords** using double asterisks"],
          narrationScript: "Welcome to this micro-topic. Let's learn the core facts step by step.",
          visualType: "concept-card",
          visualCaption: "Key Concept",
        },
      ],
      flashcards: [
        {
          id: makeId("fc"),
          question: "Sample flashcard question?",
          answer: "Sample crisp answer",
          memoryTrick: "Add a short sound-alike memory trick here",
          tag: "Core",
        },
      ],
      wordRain: [
        {
          id: makeId("wr"),
          prompt: "Sample keyword",
          options: ["Correct Match", "Distractor 1", "Distractor 2"],
          correctIndex: 0,
        },
      ],
      quiz: [
        {
          id: makeId("q"),
          question: "Sample multiple-choice question?",
          options: ["Option A", "Option B", "Option C", "Option D"],
          correctIndex: 0,
          explanation: "Short exam-focused explanation.",
        },
      ],
    };
    setPacks((prev) => [...prev, created]);
    setSelectedId(id);
    setTab("details");
  };

  const handleDuplicatePack = () => {
    if (!selected) return;
    const id = makeId("pack");
    const copy: MicroTopicPack = {
      ...JSON.parse(JSON.stringify(selected)),
      id,
      slug: `${selected.slug}-copy`,
      title: `${selected.title} (Copy)`,
      sortOrder: packs.length + 1,
    };
    setPacks((prev) => [...prev, copy]);
    setSelectedId(id);
  };

  const handleDeletePack = () => {
    if (!selected || packs.length <= 1) return;
    const remaining = packs.filter((p) => p.id !== selected.id);
    setPacks(remaining);
    setSelectedId(remaining[0].id);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/micro-packs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packs }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg({
          type: "err",
          text: data.error || "Could not save packs. Check slugs (lowercase + hyphens only).",
        });
      } else {
        setStatusMsg({
          type: "ok",
          text: `Saved ${data.count} micro-topic pack(s) live to Supabase!`,
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error while saving packs." });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAddFlashcards = () => {
    if (!selected || !bulkCardsText.trim()) return;
    const lines = bulkCardsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed: MicroFlashcard[] = lines
      .map((line) => {
        const [q, a, trick, tag] = line.split("|").map((s) => s.trim());
        if (!q || !a) return null;
        return {
          id: makeId("fc"),
          question: q,
          answer: a,
          memoryTrick: trick || "",
          tag: tag || "Exam",
        };
      })
      .filter(Boolean) as MicroFlashcard[];

    if (parsed.length > 0) {
      updateSelected((p) => ({ ...p, flashcards: [...p.flashcards, ...parsed] }));
      setBulkCardsText("");
      setShowBulkCards(false);
    }
  };

  const handleAutoGenerateWordRain = () => {
    if (!selected || selected.flashcards.length < 2) return;
    const generated: MicroWordRainItem[] = selected.flashcards.map((fc, idx, arr) => {
      const others = arr
        .filter((x) => x.id !== fc.id)
        .slice(0, 2)
        .map((x) => x.answer.split(/[.;—-]/)[0].trim().slice(0, 32));
      const correctAns = fc.answer.split(/[.;—-]/)[0].trim().slice(0, 32) || fc.answer.slice(0, 32);
      const rawOptions = [correctAns, ...others];
      // deterministic rotation so correct answer isn't always index 0
      const shift = idx % rawOptions.length;
      const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
      const correctIndex = rotated.indexOf(correctAns);
      return {
        id: makeId("wr"),
        prompt: fc.question.slice(0, 52),
        options: rotated,
        correctIndex: Math.max(0, correctIndex),
        hint: fc.memoryTrick,
      };
    });
    updateSelected((p) => ({ ...p, wordRain: generated }));
    setStatusMsg({
      type: "ok",
      text: `Generated ${generated.length} Word Rain items from your flashcards. Click Save All to publish!`,
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-sm text-slate-500 animate-pulse">Loading Micro-Topic Packs…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#141026] border border-violet-950/10 dark:border-white/10 rounded-3xl p-5 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#EC135F]">
            <Sparkles className="h-3.5 w-3.5" /> Listen · Flashcards · Word Rain · Quiz
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Micro-Topic Packs Manager
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create and manage 5-step micro-topic packs with free AI voice narration, flashcards, Word
            Rain, and quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCreatePack}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Pack
          </button>

          {selected && (
            <Link
              href={`/packs/${selected.slug}`}
              target="_blank"
              className="h-10 px-4 rounded-xl border border-[#EC135F]/30 text-[#EC135F] hover:bg-[#EC135F]/10 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Preview Student View
            </Link>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="h-10 px-5 rounded-xl bg-[#EC135F] hover:bg-[#d61055] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save All to Live"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            statusMsg.type === "ok"
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
              : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Pack List */}
        <div className="lg:col-span-4 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
            All Packs ({packs.length})
          </p>
          {packs.map((p) => {
            const active = selected?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-[#1C142B] border-[#EC135F] shadow-sm ring-2 ring-[#EC135F]/15"
                    : "bg-white/75 dark:bg-[#141026] border-slate-200 dark:border-white/10 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: p.accentColor || "#EC135F" }}
                    />
                    {p.subject}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.published
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-slate-200 dark:bg-white/10 text-slate-500"
                    }`}
                  >
                    {p.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-1 line-clamp-1">
                  {p.title}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {p.slides.length} slides · {p.flashcards.length} cards · {p.wordRain.length} rain ·{" "}
                  {p.quiz.length} quiz
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Editor */}
        {selected && (
          <div className="lg:col-span-8 bg-white dark:bg-[#141026] border border-violet-950/10 dark:border-white/10 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
            {/* Editor Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "details", label: "Pack Info", icon: Sparkles },
                    { id: "slides", label: `Listen (${selected.slides.length})`, icon: Volume2 },
                    {
                      id: "flashcards",
                      label: `Flashcards (${selected.flashcards.length})`,
                      icon: Layers,
                    },
                    {
                      id: "word-rain",
                      label: `Word Rain (${selected.wordRain.length})`,
                      icon: CloudRain,
                    },
                    { id: "quiz", label: `Quiz (${selected.quiz.length})`, icon: HelpCircle },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        tab === t.id
                          ? "bg-[#EC135F] text-white"
                          : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDuplicatePack}
                  title="Duplicate pack"
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </button>
                <button
                  type="button"
                  disabled={packs.length <= 1}
                  onClick={handleDeletePack}
                  title="Delete pack"
                  className="h-8 px-2.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>

            {/* ── TAB 1: PACK DETAILS ── */}
            {tab === "details" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Micro-Topic Title
                  </label>
                  <input
                    type="text"
                    value={selected.title}
                    onChange={(e) => updateSelected((p) => ({ ...p, title: e.target.value }))}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    URL Slug (lowercase + hyphens)
                  </label>
                  <input
                    type="text"
                    value={selected.slug}
                    onChange={(e) =>
                      updateSelected((p) => ({ ...p, slug: slugify(e.target.value) }))
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={selected.subject}
                    onChange={(e) => updateSelected((p) => ({ ...p, subject: e.target.value }))}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Breadcrumb Line
                  </label>
                  <input
                    type="text"
                    value={selected.breadcrumb}
                    onChange={(e) => updateSelected((p) => ({ ...p, breadcrumb: e.target.value }))}
                    placeholder="SSC · Railway GK › Geography › Rivers › Micro-topic 1 of 22"
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Estimated Minutes
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={selected.estimatedMinutes}
                    onChange={(e) =>
                      updateSelected((p) => ({
                        ...p,
                        estimatedMinutes: Math.max(1, Number(e.target.value) || 10),
                      }))
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Header Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selected.accentColor || "#EC135F"}
                      onChange={(e) =>
                        updateSelected((p) => ({ ...p, accentColor: e.target.value }))
                      }
                      className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={selected.accentColor || "#EC135F"}
                      onChange={(e) =>
                        updateSelected((p) => ({ ...p, accentColor: e.target.value }))
                      }
                      className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Footer Citation / Note
                  </label>
                  <input
                    type="text"
                    value={selected.footnote || ""}
                    onChange={(e) => updateSelected((p) => ({ ...p, footnote: e.target.value }))}
                    placeholder="Facts follow NCERT Class 11 Geography..."
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.published}
                      onChange={(e) =>
                        updateSelected((p) => ({ ...p, published: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#EC135F]"
                    />
                    Published (visible to students)
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.isFreePreview}
                      onChange={(e) =>
                        updateSelected((p) => ({ ...p, isFreePreview: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#EC135F]"
                    />
                    Free Preview Pack
                  </label>
                </div>
              </div>
            )}

            {/* ── TAB 2: LISTEN SLIDES ── */}
            {tab === "slides" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Wrap words in <code>**double asterisks**</code> to highlight them in pink on
                    slides.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected((p) => ({
                        ...p,
                        slides: [
                          ...p.slides,
                          {
                            id: makeId("s"),
                            heading: "New Slide Heading",
                            bullets: ["Key fact with **highlight**"],
                            narrationScript: "Narration script for the free voice assistant.",
                            visualType: "concept-card",
                            visualCaption: "Key Concept",
                          },
                        ],
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#EC135F]/10 text-[#EC135F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Slide
                  </button>
                </div>

                {selected.slides.map((slide, idx) => {
                  const updateSlide = (patch: Partial<MicroSlide>) =>
                    updateSelected((p) => ({
                      ...p,
                      slides: p.slides.map((s) => (s.id === slide.id ? { ...s, ...patch } : s)),
                    }));
                  return (
                    <div
                      key={slide.id}
                      className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-3 bg-slate-50/70 dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#EC135F]">
                          Slide {idx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              speakText({ text: slide.narrationScript, lang: "en-IN", rate: 1.0 })
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" /> Test Voice
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSelected((p) => ({
                                ...p,
                                slides: p.slides.filter((s) => s.id !== slide.id),
                              }))
                            }
                            className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                            aria-label="Delete slide"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={slide.heading}
                        onChange={(e) => updateSlide({ heading: e.target.value })}
                        placeholder="Slide Heading"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-sm font-bold"
                      />

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Bullet Points (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={slide.bullets.join("\n")}
                          onChange={(e) =>
                            updateSlide({
                              bullets: e.target.value.split("\n").filter((l) => l.trim() !== ""),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] p-2.5 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Voice Narration Script (English)
                        </label>
                        <textarea
                          rows={2}
                          value={slide.narrationScript}
                          onChange={(e) => updateSlide({ narrationScript: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] p-2.5 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Visual Type
                          </label>
                          <select
                            value={slide.visualType}
                            onChange={(e) =>
                              updateSlide({ visualType: e.target.value as SlideVisualType })
                            }
                            className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                          >
                            <option value="concept-card">Concept Visual Card</option>
                            <option value="image">Custom Image URL</option>
                            <option value="indus-map">Indus River Map SVG</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            {slide.visualType === "image"
                              ? "Image URL"
                              : slide.visualType === "indus-map"
                              ? "Highlight Key (all/indus/jhelum/chenab/ravi/beas/sutlej)"
                              : "Visual Caption"}
                          </label>
                          {slide.visualType === "image" ? (
                            <input
                              type="text"
                              value={slide.visualImageUrl || ""}
                              onChange={(e) => updateSlide({ visualImageUrl: e.target.value })}
                              placeholder="https://..."
                              className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          ) : slide.visualType === "indus-map" ? (
                            <input
                              type="text"
                              value={slide.visualHighlightKey || "all"}
                              onChange={(e) => updateSlide({ visualHighlightKey: e.target.value })}
                              className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          ) : (
                            <input
                              type="text"
                              value={slide.visualCaption || ""}
                              onChange={(e) => updateSlide({ visualCaption: e.target.value })}
                              className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Neural Voice MP3 URL (Cached for All Students)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={slide.audioUrl || ""}
                              onChange={(e) => updateSlide({ audioUrl: e.target.value })}
                              placeholder="Click Generate MP3 or paste URL"
                              className="flex-1 min-w-0 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      {/* 1-Click Indian Neural Voice MP3 Generator */}
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#141026] border border-slate-200 dark:border-white/10 px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={ttsVoice}
                            onChange={(e) =>
                              setTtsVoice(
                                e.target.value as "en-IN-NeerjaNeural" | "en-IN-PrabhatNeural"
                              )
                            }
                            aria-label="Select Indian Neural Voice"
                            className="h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-2 text-[11px] font-semibold"
                          >
                            <option value="en-IN-NeerjaNeural">Neerja (Indian Female Neural)</option>
                            <option value="en-IN-PrabhatNeural">Prabhat (Indian Male Neural)</option>
                          </select>
                          <button
                            type="button"
                            disabled={generatingSlideId === slide.id}
                            onClick={() => void handleGenerateSlideVoice(slide)}
                            className="h-8 px-3 rounded-lg bg-[#14382C] hover:bg-[#A54B22] disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#E6A63A]" />
                            {generatingSlideId === slide.id
                              ? "Generating MP3..."
                              : slide.audioUrl
                              ? "Regenerate Neural MP3"
                              : "Generate Neural MP3"}
                          </button>
                        </div>
                        {slide.audioUrl && (
                          <audio
                            controls
                            preload="none"
                            src={slide.audioUrl}
                            className="h-8 max-w-[220px]"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── TAB 3: FLASHCARDS ── */}
            {tab === "flashcards" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Students flip cards, hear answers aloud, and retry missed cards automatically.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkCards((s) => !s)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold cursor-pointer"
                    >
                      Bulk Paste
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelected((p) => ({
                          ...p,
                          flashcards: [
                            ...p.flashcards,
                            {
                              id: makeId("fc"),
                              question: "",
                              answer: "",
                              memoryTrick: "",
                              tag: "High-Yield",
                            },
                          ],
                        }))
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#EC135F]/10 text-[#EC135F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Card
                    </button>
                  </div>
                </div>

                {showBulkCards && (
                  <div className="rounded-2xl border border-amber-400/40 bg-amber-50/60 dark:bg-amber-500/10 p-4 space-y-2">
                    <p className="text-xs font-bold">
                      Paste one flashcard per line: <code>Question | Answer | Memory Trick | Tag</code>
                    </p>
                    <textarea
                      rows={4}
                      value={bulkCardsText}
                      onChange={(e) => setBulkCardsText(e.target.value)}
                      placeholder="Which river flows 100% in India? | Beas | Beas = Bharat only | Rivers"
                      className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] p-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleBulkAddFlashcards}
                      className="px-4 py-1.5 rounded-xl bg-[#EC135F] text-white text-xs font-bold cursor-pointer"
                    >
                      Import Flashcards
                    </button>
                  </div>
                )}

                {selected.flashcards.map((fc, idx) => {
                  const updateFc = (patch: Partial<MicroFlashcard>) =>
                    updateSelected((p) => ({
                      ...p,
                      flashcards: p.flashcards.map((c) => (c.id === fc.id ? { ...c, ...patch } : c)),
                    }));
                  return (
                    <div
                      key={fc.id}
                      className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-2.5 bg-slate-50/70 dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#EC135F]">
                          Card {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected((p) => ({
                              ...p,
                              flashcards: p.flashcards.filter((c) => c.id !== fc.id),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={fc.question}
                        onChange={(e) => updateFc({ question: e.target.value })}
                        placeholder="Front Question"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-sm font-semibold"
                      />
                      <input
                        type="text"
                        value={fc.answer}
                        onChange={(e) => updateFc({ answer: e.target.value })}
                        placeholder="Back Answer"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-xs"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={fc.memoryTrick || ""}
                          onChange={(e) => updateFc({ memoryTrick: e.target.value })}
                          placeholder="Sound-alike memory trick (optional)"
                          className="sm:col-span-2 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-xs"
                        />
                        <input
                          type="text"
                          value={fc.tag || ""}
                          onChange={(e) => updateFc({ tag: e.target.value })}
                          placeholder="Tag (e.g. High-Yield)"
                          className="h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-xs"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── TAB 4: WORD RAIN ── */}
            {tab === "word-rain" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Manage falling keywords &amp; answer catches for Step 3 (Word Rain).
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoGenerateWordRain}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Wand2 className="h-3.5 w-3.5" /> Auto-Generate from Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelected((p) => ({
                          ...p,
                          wordRain: [
                            ...p.wordRain,
                            {
                              id: makeId("wr"),
                              prompt: "",
                              options: ["Option 1", "Option 2", "Option 3"],
                              correctIndex: 0,
                            },
                          ],
                        }))
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#EC135F]/10 text-[#EC135F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Word
                    </button>
                  </div>
                </div>

                {selected.wordRain.map((wr, idx) => {
                  const updateWr = (patch: Partial<MicroWordRainItem>) =>
                    updateSelected((p) => ({
                      ...p,
                      wordRain: p.wordRain.map((w) => (w.id === wr.id ? { ...w, ...patch } : w)),
                    }));
                  return (
                    <div
                      key={wr.id}
                      className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-2.5 bg-slate-50/70 dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#EC135F]">
                          Falling Word #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected((p) => ({
                              ...p,
                              wordRain: p.wordRain.filter((w) => w.id !== wr.id),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={wr.prompt}
                        onChange={(e) => updateWr({ prompt: e.target.value })}
                        placeholder="Falling Keyword / Clue (e.g. Flows 100% inside India)"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-sm font-semibold"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {wr.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-1.5">
                            <input
                              type="radio"
                              name={`wr-correct-${wr.id}`}
                              checked={wr.correctIndex === optIdx}
                              onChange={() => updateWr({ correctIndex: optIdx })}
                              className="accent-emerald-500 cursor-pointer"
                              title="Mark as correct answer"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...wr.options];
                                nextOpts[optIdx] = e.target.value;
                                updateWr({ options: nextOpts });
                              }}
                              placeholder={`Choice ${optIdx + 1}`}
                              className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── TAB 5: QUIZ MCQs ── */}
            {tab === "quiz" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Select the radio button next to the correct option for each MCQ.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected((p) => ({
                        ...p,
                        quiz: [
                          ...p.quiz,
                          {
                            id: makeId("q"),
                            question: "",
                            options: ["Option A", "Option B", "Option C", "Option D"],
                            correctIndex: 0,
                            explanation: "",
                          },
                        ],
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#EC135F]/10 text-[#EC135F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Question
                  </button>
                </div>

                {selected.quiz.map((q, idx) => {
                  const updateQ = (patch: Partial<MicroQuizQuestion>) =>
                    updateSelected((p) => ({
                      ...p,
                      quiz: p.quiz.map((item) => (item.id === q.id ? { ...item, ...patch } : item)),
                    }));
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-2.5 bg-slate-50/70 dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#EC135F]">
                          Question {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected((p) => ({
                              ...p,
                              quiz: p.quiz.filter((item) => item.id !== q.id),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => updateQ({ question: e.target.value })}
                        placeholder="Quiz Question"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-sm font-semibold"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-1.5">
                            <input
                              type="radio"
                              name={`q-correct-${q.id}`}
                              checked={q.correctIndex === optIdx}
                              onChange={() => updateQ({ correctIndex: optIdx })}
                              className="accent-emerald-500 cursor-pointer"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...q.options];
                                nextOpts[optIdx] = e.target.value;
                                updateQ({ options: nextOpts });
                              }}
                              placeholder={`Option ${optIdx + 1}`}
                              className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-2.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={q.explanation || ""}
                        onChange={(e) => updateQ({ explanation: e.target.value })}
                        placeholder="Short explanation shown after answering"
                        className="w-full h-9 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141026] px-3 text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
