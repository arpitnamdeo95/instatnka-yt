"use client";

import React from "react";
import { Plus, Search } from "lucide-react";
import { DEMO_QUESTIONS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminQuestionsPage() {
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Question Bank
          </h1>
          <p className="text-sm text-slate-500">
            Add or edit bilingual MCQs, explanations, and free-preview flags.
          </p>
        </div>
        <Button variant="primary">
          <Plus className="h-4 w-4" /> Add Question
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search questions..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm"
        />
      </div>

      <div className="space-y-3">
        {DEMO_QUESTIONS.map((q, idx) => (
          <Card key={q.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-600">Q{idx + 1}</span>
                {q.preview_order && <Badge variant="teal">Free Preview #{q.preview_order}</Badge>}
              </div>
              <p className="font-medium text-slate-900 text-sm">{q.text_en}</p>
              <p className="text-xs text-slate-500">{q.text_hi}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm">Edit</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
