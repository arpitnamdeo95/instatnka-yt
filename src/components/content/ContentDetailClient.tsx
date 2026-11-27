"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PlayCircle,
  FileDown,
  Lock,
  CheckCircle2,
  XCircle,
  Bookmark,
  Layers,
  ArrowLeft,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import type {
  DemoContentItem,
  DemoFlashcard,
  DemoQuestion,
  DemoTopic,
} from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function ContentDetailClient({
  content,
  topic,
  questions,
  flashcards,
  pdfId,
}: {
  content: DemoContentItem;
  topic: DemoTopic | null;
  questions: DemoQuestion[];
  flashcards: DemoFlashcard[];
  pdfId: string | null;
}) {
  const { locale, t } = useLocale();
  const [activeTab, setActiveTab] = useState<"quiz" | "flashcards" | "pdf">("quiz");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [videoStartSec, setVideoStartSec] = useState(0);

  const title = locale === "hi" && content.title_hi ? content.title_hi : content.title_en;
  const topicName = topic ? (locale === "hi" ? topic.name_hi : topic.name_en) : "GK";

  const handleSelectOption = (q: DemoQuestion, idx: number) => {
    if (selectedAnswers[q.id] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }));
  };

  const toggleBookmark = async (qId: string) => {
    const next = !bookmarked[qId];
    setBookmarked((prev) => ({ ...prev, [qId]: next }));
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      await fetch("/api/learning/bookmarks", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: "question", itemId: qId }),
      }).catch(() => {});
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <Link
        href="/practice"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("common.back")}
      </Link>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="violet">{topicName}</Badge>
          <Badge variant="teal">{content.month}</Badge>
          <Badge variant="amber">{t("common.freePreview")}</Badge>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
          {title}
        </h1>

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-forest shadow-lg border border-forest/20">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${content.youtube_id}?start=${videoStartSec}${
              videoStartSec > 0 ? "&autoplay=1" : ""
            }`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab("quiz")}
          className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "quiz"
              ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Quiz ({questions.length})
        </button>
        <button
          onClick={() => setActiveTab("flashcards")}
          className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "flashcards"
              ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Flashcards ({flashcards.length})
        </button>
        <button
          onClick={() => setActiveTab("pdf")}
          className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "pdf"
              ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          PDF Notes
        </button>
      </div>

      {activeTab === "quiz" && (
        <div className="space-y-5">
          {questions.map((q, qIdx) => {
            const isLocked = !q.preview_order || q.preview_order > 5;
            const chosen = selectedAnswers[q.id];
            const isAnswered = chosen !== undefined;

            if (isLocked) {
              return (
                <Card key={q.id} className="p-6 bg-slate-50 border-dashed border-slate-300">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                        <Lock className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {t("quiz.freeLimitTitle")} (Q{qIdx + 1})
                        </h3>
                        <p className="text-xs text-slate-600">{t("quiz.freeLimitDesc")}</p>
                      </div>
                    </div>
                    <Link href="/login">
                      <Button variant="primary" size="sm">
                        {t("common.startFree")}
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            }

            return (
              <Card key={q.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-peacock">
                      {t("quiz.question")} {qIdx + 1} • {t("common.freePreview")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoStartSec((qIdx + 1) * 85);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-terracotta/10 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-terracotta hover:bg-terracotta/20 cursor-pointer"
                    >
                      <PlayCircle className="h-3 w-3" />
                      Watch at {String(Math.floor(((qIdx + 1) * 85) / 60)).padStart(2, "0")}:
                      {String(((qIdx + 1) * 85) % 60).padStart(2, "0")}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      bookmarked[q.id]
                        ? "text-gold bg-gold/15"
                        : "text-muted hover:bg-sand"
                    }`}
                    aria-label="Bookmark question"
                  >
                    <Bookmark className="h-4 w-4 fill-current" />
                  </button>
                </div>

                <p className="font-semibold text-slate-900 text-base sm:text-lg">
                  {locale === "hi" && q.text_hi ? q.text_hi : q.text_en}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = oIdx === q.correct_index;

                    let style = "border-slate-200 bg-white hover:border-indigo-300";
                    if (isAnswered) {
                      if (isCorrect) style = "border-emerald-500 bg-emerald-50 text-emerald-900";
                      else if (isSelected) style = "border-red-400 bg-red-50 text-red-900";
                      else style = "border-slate-200 bg-slate-50 opacity-60";
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(q, oIdx)}
                        className={`flex items-center justify-between rounded-xl border-2 p-3.5 text-left text-sm font-medium transition-all cursor-pointer ${style}`}
                      >
                        <span>{locale === "hi" && opt.hi ? opt.hi : opt.en}</span>
                        {isAnswered && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-xl bg-indigo-50/70 p-4 text-sm text-indigo-950 border border-indigo-100">
                    <span className="font-bold block mb-1">{t("quiz.explanation")}:</span>
                    {locale === "hi" && q.explanation_hi ? q.explanation_hi : q.explanation_en}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === "flashcards" && (
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <Layers className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900">
            {flashcards.length} Spaced-Repetition Flashcards
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Practice with our 5-box Leitner memory deck so key appointments and articles stick before exam day.
          </p>
          <Link href="/flashcards">
            <Button variant="teal">Open Flashcard Deck</Button>
          </Link>
        </Card>
      )}

      {activeTab === "pdf" && (
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileDown className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900">
            {content.pdf_title}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Protected PDF notes are watermarked with your registered phone number or email for offline study.
          </p>
          <div className="flex justify-center gap-3">
            {pdfId ? (
              <a href={`/api/pdf/download/${pdfId}`} target="_blank" rel="noopener noreferrer">
                <Button variant="primary">
                  <FileDown className="h-4 w-4" />
                  Download Watermarked PDF
                </Button>
              </a>
            ) : (
              <Link href="/login">
                <Button variant="primary">
                  <PlayCircle className="h-4 w-4" />
                  Unlock PDF Download
                </Button>
              </Link>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
