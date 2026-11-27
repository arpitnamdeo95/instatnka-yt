"use client";

import React, { useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { DEMO_QUESTIONS, DEMO_FLASHCARDS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";

export default function SavedPage() {
  const [tab, setTab] = useState<"questions" | "flashcards">("questions");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <Bookmark className="h-5 w-5 fill-current" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Saved Items</h1>
          <p className="text-sm text-slate-500">Quickly revise bookmarked questions & flashcards.</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setTab("questions")}
          className={`px-4 py-2 text-sm font-semibold rounded-t-xl cursor-pointer ${
            tab === "questions"
              ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
              : "text-slate-600"
          }`}
        >
          Questions (2)
        </button>
        <button
          onClick={() => setTab("flashcards")}
          className={`px-4 py-2 text-sm font-semibold rounded-t-xl cursor-pointer ${
            tab === "flashcards"
              ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
              : "text-slate-600"
          }`}
        >
          Flashcards (2)
        </button>
      </div>

      {tab === "questions" ? (
        <div className="space-y-4">
          {DEMO_QUESTIONS.slice(0, 2).map((q) => (
            <Card key={q.id} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Badge variant="violet">Saved Question</Badge>
                <button className="text-slate-400 hover:text-red-500 cursor-pointer" aria-label="Remove bookmark">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="font-semibold text-slate-900">{q.text_en}</p>
              <p className="text-xs text-emerald-700 font-medium">
                Answer: {q.options[q.correct_index].en}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {DEMO_FLASHCARDS.slice(0, 2).map((f) => (
            <Card key={f.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-slate-900">{f.front_en}</p>
                <p className="text-sm text-slate-600 mt-1">{f.back_en}</p>
              </div>
              <Badge variant="teal">Box {f.box}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
