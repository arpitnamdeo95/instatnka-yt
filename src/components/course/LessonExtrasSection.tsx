"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  AlignLeft,
  HelpCircle,
  Layers,
  ExternalLink,
  CheckCircle2,
  XCircle,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";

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

interface RichContent {
  monthTag: string;
  topicTag: string;
  paragraphs: string;
  mcqs: LessonMcq[];
  flashcards: LessonFlashcard[];
  links: LessonLink[];
}

export function LessonExtrasSection({
  partId,
  canAccess,
}: {
  partId: string;
  canAccess: boolean;
}) {
  const [content, setContent] = useState<RichContent | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!partId || !canAccess) return;
    fetch(`/api/course/lesson-content?partId=${encodeURIComponent(partId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.content) setContent(d.content);
      })
      .catch(() => {});
  }, [partId, canAccess]);

  if (!canAccess) return null;

  return (
    <div className="space-y-5">
      {/* #5 DOWNLOAD WATERMARKED PDF NOTES BAR */}
      <Card className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#141B5E] to-[#2563EB] text-white border-none">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#C9F269] text-[#141B5E] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
              Watermarked PDF Notes
            </span>
            {content?.monthTag && (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                {content.monthTag}
              </span>
            )}
            {content?.topicTag && (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                {content.topicTag}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-white/85 pt-0.5">
            Download these lesson notes, flashcards &amp; MCQs as a protected PDF stamped with your phone number.
          </p>
        </div>

        <a
          href={`/api/course/lesson-pdf/${encodeURIComponent(partId)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] hover:bg-white px-4 py-2 text-xs font-extrabold transition-colors shrink-0 shadow-md"
        >
          <Download className="h-3.5 w-3.5" /> Download PDF Notes
        </a>
      </Card>

      {/* WRITTEN STUDY NOTES & PARAGRAPHS */}
      {content?.paragraphs?.trim() && (
        <Card className="p-5 sm:p-6 space-y-3">
          <h3 className="font-bold text-base text-[#141B5E] dark:text-white flex items-center gap-2">
            <AlignLeft className="h-4 w-4 text-[#2563EB]" /> Lesson Summary &amp; Study Notes
          </h3>
          <div className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
            {content.paragraphs}
          </div>
        </Card>
      )}

      {/* INTERACTIVE LESSON MCQS */}
      {content && content.mcqs.length > 0 && (
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-[#141B5E] dark:text-white flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#2563EB]" /> Lesson Practice MCQs
            </h3>
            <Badge variant="violet">{content.mcqs.length} Questions</Badge>
          </div>

          <div className="space-y-4">
            {content.mcqs.map((q, idx) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/10 p-4 space-y-3"
                >
                  <p className="text-sm font-bold text-[#141B5E] dark:text-white">
                    Q{idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correctIndex;
                      const isChosen = picked === oIdx;
                      let cls =
                        "bg-white dark:bg-[#121A2B] border-black/10 dark:border-white/10 hover:border-[#2563EB]";
                      if (isAnswered) {
                        if (isCorrect)
                          cls = "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200";
                        else if (isChosen)
                          cls = "bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300";
                        else cls = "opacity-60 bg-white/60 dark:bg-white/5 border-black/5";
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                          className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-all ${cls}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          )}
                          {isAnswered && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && q.explanation && (
                    <p className="text-xs text-[#141B5E] dark:text-[#C9F269] bg-blue-50 dark:bg-blue-500/10 rounded-xl px-3 py-2">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* INTERACTIVE LESSON FLASHCARDS */}
      {content && content.flashcards.length > 0 && (
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#141B5E] dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-600" /> Lesson Flip Flashcards
            </h3>
            <span className="text-xs text-slate-400">Tap any card to flip</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {content.flashcards.map((fc) => {
              const flipped = Boolean(flippedIds[fc.id]);
              return (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() => setFlippedIds((p) => ({ ...p, [fc.id]: !p[fc.id] }))}
                  className={`rounded-2xl p-4 text-left border transition-all cursor-pointer space-y-2 ${
                    flipped
                      ? "bg-gradient-to-br from-[#141B5E] to-[#2563EB] text-white border-transparent shadow-md"
                      : "bg-[#F6F7FA] dark:bg-white/[0.04] text-[#141B5E] dark:text-white border-black/[0.07] dark:border-white/10 hover:border-[#2563EB]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider opacity-75">
                    <span>{flipped ? "Answer" : "Term"}</span>
                    <RotateCw className="h-3 w-3" />
                  </div>
                  <p className="font-bold text-sm leading-snug">{flipped ? fc.back : fc.front}</p>
                  {flipped && fc.hook && (
                    <p className="text-[11px] text-[#C9F269] flex items-center gap-1 pt-1">
                      <Sparkles className="h-3 w-3 shrink-0" /> {fc.hook}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* USEFUL REFERENCE LINKS */}
      {content && content.links.length > 0 && (
        <Card className="p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#141B5E] dark:text-white flex items-center gap-2">
            <ExternalLink className="h-4 w-4 text-[#2563EB]" /> Useful Reference Links
          </h3>
          <div className="flex flex-wrap gap-2">
            {content.links.map((lk) => (
              <a
                key={lk.id}
                href={lk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-300 px-3.5 py-1.5 text-xs font-bold hover:underline"
              >
                <ExternalLink className="h-3 w-3" /> {lk.label}
              </a>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
