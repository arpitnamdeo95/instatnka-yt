"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Clock,
  Award,
  ArrowLeft,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  X,
  Save,
  ListChecks,
  Loader2,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import { BulkCsvPanel } from "@/components/admin/BulkCsvPanel";

type MockTest = {
  id: string;
  title_en: string;
  duration_min: number;
  sections: string[];
  negative_marking: number;
  pass_mark: number;
  certificate_eligible_mark: number;
  published: boolean;
  question_count: number;
  attempt_count: number;
};

type MockQuestion = {
  question_id: string;
  section_name: string;
  text_en: string;
  options: string[];
  correct_index: number;
  explanation_en: string;
  difficulty: "easy" | "medium" | "hard";
};

type SettingsForm = {
  title_en: string;
  duration_min: string;
  sectionsText: string;
  negative_marking: string;
  pass_mark: string;
  certificate_eligible_mark: string;
  published: boolean;
};

type QuestionForm = {
  question_id: string | null;
  section_name: string;
  text_en: string;
  options: string[];
  correct_index: number;
  explanation_en: string;
  difficulty: "easy" | "medium" | "hard";
};

const emptySettings: SettingsForm = {
  title_en: "",
  duration_min: "30",
  sectionsText: "Current Affairs, Static GK",
  negative_marking: "0.5",
  pass_mark: "40",
  certificate_eligible_mark: "60",
  published: false,
};

const inputCls =
  "w-full h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3.5 text-sm text-slate-900 dark:text-white outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";
const labelCls = "block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm px-5 h-11 transition-colors disabled:opacity-60 cursor-pointer";
const outlineBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-800 dark:text-white font-semibold text-xs px-3.5 h-9 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer";

function toSettingsForm(t: MockTest): SettingsForm {
  return {
    title_en: t.title_en,
    duration_min: String(t.duration_min),
    sectionsText: t.sections.join(", "),
    negative_marking: String(t.negative_marking),
    pass_mark: String(t.pass_mark),
    certificate_eligible_mark: String(t.certificate_eligible_mark),
    published: t.published,
  };
}

function parseSections(text: string): string[] {
  const list = text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? Array.from(new Set(list)) : ["General Awareness"];
}

async function postAction(payload: Record<string, unknown>) {
  const res = await fetch("/api/admin/mock-tests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export default function AdminMockTestsPage() {
  const [loading, setLoading] = useState(true);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Settings modal (create / edit)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [settings, setSettings] = useState<SettingsForm>(emptySettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Manage Questions view
  const [activeTestId, setActiveTestId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [qForm, setQForm] = useState<QuestionForm | null>(null);
  const [bulkCsvOpen, setBulkCsvOpen] = useState(false);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [confirmDeleteTestId, setConfirmDeleteTestId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadTests = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/mock-tests");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load mock tests");
      setMockTests(data.mockTests || []);
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not load mock tests");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadQuestions = useCallback(async (testId: string) => {
    try {
      const res = await fetch(`/api/admin/mock-tests?mockTestId=${testId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load questions");
      setMockTests(data.mockTests || []);
      setQuestions(data.questions || []);
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not load questions");
    } finally {
      setQuestionsLoading(false);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      loadTests();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadTests]);

  const activeTest = mockTests.find((t) => t.id === activeTestId) || null;

  // ---------- Settings (create / edit) ----------
  const openCreate = () => {
    setEditingTestId(null);
    setSettings(emptySettings);
    setSettingsOpen(true);
  };

  const openEdit = (t: MockTest) => {
    setEditingTestId(t.id);
    setSettings(toSettingsForm(t));
    setSettingsOpen(true);
  };

  const saveSettings = async () => {
    if (settings.title_en.trim().length < 3) {
      showNotice("err", "Please enter a test name (at least 3 letters).");
      return;
    }
    setSavingSettings(true);
    try {
      const payload = {
        title_en: settings.title_en.trim(),
        duration_min: Number(settings.duration_min) || 30,
        sections: parseSections(settings.sectionsText),
        negative_marking: Number(settings.negative_marking) || 0,
        pass_mark: Number(settings.pass_mark) || 0,
        certificate_eligible_mark: Number(settings.certificate_eligible_mark) || 0,
        published: settings.published,
      };
      if (editingTestId) {
        await postAction({ action: "update_mock_test", id: editingTestId, ...payload });
        showNotice("ok", "Test settings saved.");
        setSettingsOpen(false);
        await loadTests();
      } else {
        const data = await postAction({ action: "create_mock_test", ...payload });
        showNotice("ok", "Mock test created. Now add questions.");
        setSettingsOpen(false);
        await loadTests();
        if (data.mockTest?.id) {
          openManage(data.mockTest.id);
        }
      }
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not save");
    } finally {
      setSavingSettings(false);
    }
  };

  const togglePublish = async (t: MockTest) => {
    if (!t.published && t.question_count === 0) {
      showNotice("err", "Add at least 1 question before publishing.");
      return;
    }
    setBusyId(t.id);
    try {
      await postAction({ action: "update_mock_test", id: t.id, published: !t.published });
      showNotice("ok", t.published ? "Test hidden from students." : "Test is now live for students.");
      await loadTests();
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not update");
    } finally {
      setBusyId(null);
    }
  };

  const deleteTest = async (id: string) => {
    setBusyId(id);
    try {
      await postAction({ action: "delete_mock_test", id });
      showNotice("ok", "Mock test deleted.");
      setConfirmDeleteTestId(null);
      await loadTests();
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not delete");
    } finally {
      setBusyId(null);
    }
  };

  // ---------- Questions ----------
  const openManage = (testId: string) => {
    setActiveTestId(testId);
    setQuestions([]);
    setQForm(null);
    setBulkCsvOpen(false);
    setQuestionsLoading(true);
    loadQuestions(testId);
  };

  const newQuestionForm = (): QuestionForm => ({
    question_id: null,
    section_name: activeTest?.sections[0] || "General Awareness",
    text_en: "",
    options: ["", "", "", ""],
    correct_index: 0,
    explanation_en: "",
    difficulty: "medium",
  });

  const saveQuestion = async (addAnother: boolean) => {
    if (!qForm || !activeTestId) return;
    if (qForm.text_en.trim().length < 3) {
      showNotice("err", "Please type the question.");
      return;
    }
    if (qForm.options.some((o) => !o.trim())) {
      showNotice("err", "Please fill all 4 options.");
      return;
    }
    setSavingQuestion(true);
    try {
      const base = {
        mock_test_id: activeTestId,
        section_name: qForm.section_name,
        text_en: qForm.text_en.trim(),
        options: qForm.options.map((o) => o.trim()),
        correct_index: qForm.correct_index,
        explanation_en: qForm.explanation_en.trim(),
        difficulty: qForm.difficulty,
      };
      if (qForm.question_id) {
        await postAction({ action: "update_question", question_id: qForm.question_id, ...base });
        showNotice("ok", "Question updated.");
      } else {
        await postAction({ action: "add_question", ...base });
        showNotice("ok", "Question added.");
      }
      await loadQuestions(activeTestId);
      setQForm(addAnother ? { ...newQuestionForm(), section_name: qForm.section_name } : null);
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not save question");
    } finally {
      setSavingQuestion(false);
    }
  };

  const removeQuestion = async (questionId: string) => {
    if (!activeTestId) return;
    setBusyId(questionId);
    try {
      await postAction({ action: "remove_question", mock_test_id: activeTestId, question_id: questionId });
      showNotice("ok", "Question removed.");
      setConfirmRemoveId(null);
      await loadQuestions(activeTestId);
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not remove");
    } finally {
      setBusyId(null);
    }
  };

  const moveQuestion = async (index: number, dir: -1 | 1) => {
    if (!activeTestId) return;
    const target = index + dir;
    if (target < 0 || target >= questions.length) return;
    const reordered = [...questions];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setQuestions(reordered);
    try {
      await postAction({
        action: "reorder_questions",
        mock_test_id: activeTestId,
        ordered_question_ids: reordered.map((q) => q.question_id),
      });
    } catch (e) {
      showNotice("err", e instanceof Error ? e.message : "Could not reorder");
      loadQuestions(activeTestId);
    }
  };

  // ---------- Render ----------
  const noticeBar = notice && (
    <div
      className={`fixed top-5 right-5 z-[100] rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg ${notice.type === "ok" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
        }`}
    >
      {notice.text}
    </div>
  );

  const settingsModal = settingsOpen && (
    <div className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#121826] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {editingTestId ? "Edit Test Settings" : "Create New Mock Test"}
          </h2>
          <button type="button" onClick={() => setSettingsOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer" aria-label="Close">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        <div>
          <label className={labelCls}>Test Name</label>
          <input
            className={inputCls}
            placeholder="e.g. SSC CGL Current Affairs Full Mock #1"
            value={settings.title_en}
            onChange={(e) => setSettings({ ...settings, title_en: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Time Limit (minutes)</label>
            <input type="number" min={1} className={inputCls} value={settings.duration_min} onChange={(e) => setSettings({ ...settings, duration_min: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Minus Marks per Wrong Answer</label>
            <input type="number" step="0.01" min={0} className={inputCls} value={settings.negative_marking} onChange={(e) => setSettings({ ...settings, negative_marking: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Pass Mark (%)</label>
            <input type="number" min={0} max={100} className={inputCls} value={settings.pass_mark} onChange={(e) => setSettings({ ...settings, pass_mark: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Certificate Mark (%)</label>
            <input type="number" min={0} max={100} className={inputCls} value={settings.certificate_eligible_mark} onChange={(e) => setSettings({ ...settings, certificate_eligible_mark: e.target.value })} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Sections (separate with commas)</label>
          <input
            className={inputCls}
            placeholder="Current Affairs, Static GK, Polity"
            value={settings.sectionsText}
            onChange={(e) => setSettings({ ...settings, sectionsText: e.target.value })}
          />
          <p className="text-[11px] text-slate-500 mt-1">Each correct answer gives +2 marks.</p>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
          <input type="checkbox" className="h-4 w-4 accent-violet-600" checked={settings.published} onChange={(e) => setSettings({ ...settings, published: e.target.checked })} />
          <span className="text-sm font-semibold text-slate-800 dark:text-white">Show this test to students (Live)</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={outlineBtn} onClick={() => setSettingsOpen(false)}>Cancel</button>
          <button type="button" className={primaryBtn} disabled={savingSettings} onClick={saveSettings}>
            {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {editingTestId ? "Save Settings" : "Create Test"}
          </button>
        </div>
      </div>
    </div>
  );

  // ===== Manage Questions view =====
  if (activeTestId) {
    return (
      <div className="space-y-6 max-w-5xl">
        {noticeBar}
        {settingsModal}
        <button type="button" onClick={() => { setActiveTestId(null); loadTests(); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:underline cursor-pointer">
          <ArrowLeft className="h-4 w-4" /> Back to all mock tests
        </button>

        <div className="rounded-3xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${activeTest?.published ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300"}`}>
                {activeTest?.published ? "Live" : "Draft"}
              </span>
              <span className="text-xs text-slate-500">{questions.length} questions • {activeTest?.duration_min} mins</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{activeTest?.title_en || "Mock Test"}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeTest && (
              <button type="button" className={outlineBtn} onClick={() => openEdit(activeTest)}>
                <Pencil className="h-3.5 w-3.5" /> Settings
              </button>
            )}
            {questions.length > 0 && (
              <Link href={`/mock-tests/${activeTestId}`} target="_blank" className={outlineBtn}>
                <ExternalLink className="h-3.5 w-3.5" /> Preview
              </Link>
            )}
            <button
              type="button"
              className={outlineBtn}
              onClick={() => {
                setBulkCsvOpen((v) => !v);
                setQForm(null);
              }}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Bulk CSV Upload
            </button>
            <button type="button" className={primaryBtn} onClick={() => { setBulkCsvOpen(false); setQForm(newQuestionForm()); }}>
              <Plus className="h-4 w-4" /> Add Question
            </button>
          </div>
        </div>

        {bulkCsvOpen && (
          <BulkCsvPanel
            mode="mcq"
            mockTestId={activeTestId}
            defaultSectionName={activeTest?.sections?.[0] || "General Awareness"}
            title="Bulk Upload Questions to This Mock Test"
            onClose={() => setBulkCsvOpen(false)}
            onImported={async (count) => {
              showNotice("ok", `Added ${count} questions from CSV!`);
              setBulkCsvOpen(false);
              await loadQuestions(activeTestId);
            }}
          />
        )}

        {qForm && (
          <div className="rounded-3xl bg-white dark:bg-white/5 border-2 border-violet-300 dark:border-violet-500/40 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{qForm.question_id ? "Edit Question" : "New Question"}</h2>
              <button type="button" onClick={() => setQForm(null)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer" aria-label="Close">
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Section</label>
                <select className={inputCls} value={qForm.section_name} onChange={(e) => setQForm({ ...qForm, section_name: e.target.value })}>
                  {Array.from(new Set([...(activeTest?.sections || []), qForm.section_name])).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Difficulty</label>
                <select className={inputCls} value={qForm.difficulty} onChange={(e) => setQForm({ ...qForm, difficulty: e.target.value as QuestionForm["difficulty"] })}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Question</label>
              <textarea
                rows={3}
                className={`${inputCls} h-auto py-3`}
                placeholder="Type the question here..."
                value={qForm.text_en}
                onChange={(e) => setQForm({ ...qForm, text_en: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className={labelCls}>Options — tap the circle to mark the right answer</label>
              {qForm.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQForm({ ...qForm, correct_index: idx })}
                    className={`h-10 w-10 shrink-0 rounded-full font-bold text-sm flex items-center justify-center cursor-pointer transition-colors ${qForm.correct_index === idx ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                      }`}
                    aria-label={`Mark option ${String.fromCharCode(65 + idx)} correct`}
                  >
                    {qForm.correct_index === idx ? <CheckCircle2 className="h-5 w-5" /> : String.fromCharCode(65 + idx)}
                  </button>
                  <input
                    className={inputCls}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    value={opt}
                    onChange={(e) => {
                      const next = [...qForm.options];
                      next[idx] = e.target.value;
                      setQForm({ ...qForm, options: next });
                    }}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className={labelCls}>Explanation (shown after the test)</label>
              <textarea
                rows={2}
                className={`${inputCls} h-auto py-3`}
                placeholder="Why is this the right answer?"
                value={qForm.explanation_en}
                onChange={(e) => setQForm({ ...qForm, explanation_en: e.target.value })}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={outlineBtn} onClick={() => setQForm(null)}>Cancel</button>
              {!qForm.question_id && (
                <button type="button" className={outlineBtn} disabled={savingQuestion} onClick={() => saveQuestion(true)}>
                  Save &amp; Add Another
                </button>
              )}
              <button type="button" className={primaryBtn} disabled={savingQuestion} onClick={() => saveQuestion(false)}>
                {savingQuestion ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Question
              </button>
            </div>
          </div>
        )}

        {questionsLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-500 text-sm gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading questions...
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-3">
            <ListChecks className="h-10 w-10 text-violet-500 mx-auto" />
            <p className="font-bold text-slate-800 dark:text-white">No questions yet</p>
            <p className="text-sm text-slate-500">Click &quot;Add Question&quot; to create the first MCQ for this test.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div key={q.question_id} className="rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-violet-600">Q{idx + 1}</span>
                      <span className="rounded-full bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">{q.section_name}</span>
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 capitalize">{q.difficulty}</span>
                    </div>
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{q.text_en}</p>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button type="button" disabled={idx === 0} onClick={() => moveQuestion(idx, -1)} className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center disabled:opacity-30 cursor-pointer" aria-label="Move up">
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button type="button" disabled={idx === questions.length - 1} onClick={() => moveQuestion(idx, 1)} className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center disabled:opacity-30 cursor-pointer" aria-label="Move down">
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className={`rounded-xl px-3 py-2 text-xs font-medium ${oi === q.correct_index ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-400/40" : "bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"}`}>
                      <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    className={outlineBtn}
                    onClick={() =>
                      setQForm({
                        question_id: q.question_id,
                        section_name: q.section_name,
                        text_en: q.text_en,
                        options: [...q.options, "", "", "", ""].slice(0, 4),
                        correct_index: q.correct_index,
                        explanation_en: q.explanation_en,
                        difficulty: q.difficulty,
                      })
                    }
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  {confirmRemoveId === q.question_id ? (
                    <>
                      <button type="button" className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white font-bold text-xs px-3.5 h-9 cursor-pointer disabled:opacity-60" disabled={busyId === q.question_id} onClick={() => removeQuestion(q.question_id)}>
                        {busyId === q.question_id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Confirm Remove
                      </button>
                      <button type="button" className={outlineBtn} onClick={() => setConfirmRemoveId(null)}>Cancel</button>
                    </>
                  ) : (
                    <button type="button" className={`${outlineBtn} text-rose-600 dark:text-rose-400`} onClick={() => setConfirmRemoveId(q.question_id)}>
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ===== All tests view =====
  return (
    <div className="space-y-6 max-w-6xl">
      {noticeBar}
      {settingsModal}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Mock Test Builder</h1>
          <p className="text-sm text-slate-500">Create full mock tests, add MCQs, and make them live for students.</p>
        </div>
        <button type="button" className={primaryBtn} onClick={openCreate}>
          <Plus className="h-4 w-4" /> Create Mock Test
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500 text-sm gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading mock tests...
        </div>
      ) : mockTests.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-3">
          <ListChecks className="h-10 w-10 text-violet-500 mx-auto" />
          <p className="font-bold text-slate-800 dark:text-white">No mock tests yet</p>
          <p className="text-sm text-slate-500">Click &quot;Create Mock Test&quot; to build your first one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockTests.map((t) => (
            <div key={t.id} className="rounded-3xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${t.published ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300"}`}>
                  {t.published ? "Live" : "Draft"}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-violet-500" /> {t.duration_min} mins
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.title_en}</h2>
              <p className="text-xs text-slate-500">
                {t.question_count} questions • Minus {t.negative_marking} per wrong • Certificate at {t.certificate_eligible_mark}% • {t.attempt_count} attempts
              </p>
              <div className="flex flex-wrap gap-1.5">
                {t.sections.map((s) => (
                  <span key={s} className="rounded-full bg-slate-100 dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">{s}</span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button type="button" className={`${outlineBtn} border-violet-300 text-violet-700 dark:text-violet-300`} onClick={() => openManage(t.id)}>
                  <ListChecks className="h-3.5 w-3.5" /> Manage Questions
                </button>
                <button type="button" className={outlineBtn} onClick={() => openEdit(t)}>
                  <Award className="h-3.5 w-3.5 text-amber-500" /> Settings
                </button>
                <button type="button" className={outlineBtn} disabled={busyId === t.id} onClick={() => togglePublish(t)}>
                  {t.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {t.published ? "Hide" : "Go Live"}
                </button>
                {confirmDeleteTestId === t.id ? (
                  <>
                    <button type="button" className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white font-bold text-xs px-3.5 h-9 cursor-pointer disabled:opacity-60" disabled={busyId === t.id} onClick={() => deleteTest(t.id)}>
                      <Trash2 className="h-3.5 w-3.5" /> Confirm Delete
                    </button>
                    <button type="button" className={outlineBtn} onClick={() => setConfirmDeleteTestId(null)}>Cancel</button>
                  </>
                ) : (
                  <button type="button" className={`${outlineBtn} text-rose-600 dark:text-rose-400`} onClick={() => setConfirmDeleteTestId(t.id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
