"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { BulkCsvPanel } from "@/components/admin/BulkCsvPanel";

interface MockOption {
  id: string;
  title_en: string;
  sections: string[];
}

interface LessonOption {
  id: string;
  title: string;
  courseTitle: string;
}

export default function AdminUploadsPage() {
  const [targetType, setTargetType] = useState<"questions" | "mock" | "lesson_mcq" | "lesson_fc" | "flashcards">("mock");
  const [mockTests, setMockTests] = useState<MockOption[]>([]);
  const [selectedMockId, setSelectedMockId] = useState("");
  const [sectionName, setSectionName] = useState("General Awareness");

  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [selectedPartId, setSelectedPartId] = useState("");

  useEffect(() => {
    fetch("/api/admin/mock-tests")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list: MockOption[] = d?.mockTests || [];
        setMockTests(list);
        if (list[0]) {
          setSelectedMockId(list[0].id);
          setSectionName(list[0].sections?.[0] || "General Awareness");
        }
      })
      .catch(() => {});

    fetch("/api/admin/course")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const c = d?.course;
        if (c?.chapters) {
          const items: LessonOption[] = [];
          for (const ch of c.chapters) {
            for (const p of ch.parts || []) {
              items.push({ id: p.id, title: p.title, courseTitle: c.title });
            }
          }
          setLessons(items);
          if (items[0]) setSelectedPartId(items[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const activeMock = mockTests.find((m) => m.id === selectedMockId);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-forest">
          Bulk CSV Upload
        </h1>
        <p className="text-sm text-muted">
          Upload any CSV file — we automatically detect columns for questions, options, answers (A/B/C/D, 1-4, 0-3, or text), and flashcards.
        </p>
      </div>

      <Card className="p-5 sm:p-6 space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            Where should these rows go?
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "mock", label: "Into a Mock Test" },
              { id: "lesson_mcq", label: "Into a Course Lesson (MCQs)" },
              { id: "lesson_fc", label: "Into a Course Lesson (Flashcards)" },
              { id: "questions", label: "General Question Bank" },
              { id: "flashcards", label: "General Flashcards" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTargetType(item.id as typeof targetType)}
                className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  targetType === item.id
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {targetType === "mock" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Select Mock Test
              </label>
              <select
                value={selectedMockId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedMockId(id);
                  const found = mockTests.find((m) => m.id === id);
                  if (found?.sections?.[0]) setSectionName(found.sections[0]);
                }}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm"
              >
                {mockTests.length === 0 ? (
                  <option value="">No mock tests created yet</option>
                ) : (
                  mockTests.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title_en}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Section Name
              </label>
              <select
                value={sectionName}
                onChange={(e) => setSectionName(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm"
              >
                {(activeMock?.sections || ["General Awareness"]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {(targetType === "lesson_mcq" || targetType === "lesson_fc") && (
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Select Course Lesson
            </label>
            <select
              value={selectedPartId}
              onChange={(e) => setSelectedPartId(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-sm"
            >
              {lessons.length === 0 ? (
                <option value="">No lessons found yet</option>
              ) : (
                lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({l.courseTitle})
                  </option>
                ))
              )}
            </select>
          </div>
        )}
      </Card>

      <BulkCsvPanel
        mode={targetType === "flashcards" || targetType === "lesson_fc" ? "flashcards" : "mcq"}
        mockTestId={targetType === "mock" ? selectedMockId || undefined : undefined}
        defaultSectionName={targetType === "mock" ? sectionName : undefined}
        partId={targetType === "lesson_mcq" || targetType === "lesson_fc" ? selectedPartId || undefined : undefined}
      />
    </div>
  );
}
