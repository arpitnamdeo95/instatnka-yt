"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, ArrowRight } from "lucide-react";
import { DEMO_QUESTIONS, DEMO_FLASHCARDS, DEMO_CLASSES } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";

export default function SavedPage() {
  const [tab, setTab] = useState<"questions" | "flashcards" | "classes">("questions");
  const [savedQuestions, setSavedQuestions] = useState(DEMO_QUESTIONS.slice(0, 2));
  const [savedFlashcards, setSavedFlashcards] = useState(DEMO_FLASHCARDS.slice(0, 2));
  const [savedClasses, setSavedClasses] = useState(DEMO_CLASSES.slice(0, 2));

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gold/20 text-forest flex items-center justify-center">
            <Bookmark className="h-5 w-5 fill-current text-terracotta" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-forest">Saved Bookmarks Hub</h1>
            <p className="text-sm text-muted">
              Quickly revise bookmarked questions, Leitner flashcards &amp; classes before exam day.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-forest/15 pb-2">
          <button
            type="button"
            onClick={() => setTab("questions")}
            className={`px-4 py-2 text-sm font-semibold rounded-full cursor-pointer transition-colors ${
              tab === "questions"
                ? "bg-forest text-cream-2"
                : "text-muted hover:text-forest hover:bg-sand"
            }`}
          >
            Questions ({savedQuestions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("flashcards")}
            className={`px-4 py-2 text-sm font-semibold rounded-full cursor-pointer transition-colors ${
              tab === "flashcards"
                ? "bg-forest text-cream-2"
                : "text-muted hover:text-forest hover:bg-sand"
            }`}
          >
            Flashcards ({savedFlashcards.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("classes")}
            className={`px-4 py-2 text-sm font-semibold rounded-full cursor-pointer transition-colors ${
              tab === "classes"
                ? "bg-forest text-cream-2"
                : "text-muted hover:text-forest hover:bg-sand"
            }`}
          >
            Classes ({savedClasses.length})
          </button>
        </div>

        {tab === "questions" && (
          <div className="space-y-4">
            {savedQuestions.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted">
                No saved questions yet. Bookmark questions during practice!
              </Card>
            ) : (
              savedQuestions.map((q) => (
                <Card key={q.id} className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="violet">Saved Question</Badge>
                    <button
                      type="button"
                      onClick={() => setSavedQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                      className="text-muted hover:text-red-600 cursor-pointer"
                      aria-label="Remove bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="font-semibold text-forest">{q.text_en}</p>
                  <p className="text-xs text-peacock font-semibold">
                    Answer: {q.options[q.correct_index].en}
                  </p>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "flashcards" && (
          <div className="space-y-4">
            {savedFlashcards.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted">
                No saved flashcards yet.
              </Card>
            ) : (
              savedFlashcards.map((f) => (
                <Card key={f.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg text-forest">{f.front_en}</p>
                    <p className="text-sm text-muted mt-1">{f.back_en}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="teal">Box {f.box}</Badge>
                    <button
                      type="button"
                      onClick={() => setSavedFlashcards((prev) => prev.filter((item) => item.id !== f.id))}
                      className="text-muted hover:text-red-600 cursor-pointer"
                      aria-label="Remove flashcard bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "classes" && (
          <div className="space-y-4">
            {savedClasses.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted">
                No saved classes yet.
              </Card>
            ) : (
              savedClasses.map((cls) => (
                <Card key={cls.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg text-forest">{cls.title_en}</p>
                    <p className="text-xs text-muted mt-1">{cls.month}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/c/${cls.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-peacock hover:underline"
                    >
                      Open Class <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSavedClasses((prev) => prev.filter((item) => item.id !== cls.id))}
                      className="text-muted hover:text-red-600 cursor-pointer"
                      aria-label="Remove class bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
