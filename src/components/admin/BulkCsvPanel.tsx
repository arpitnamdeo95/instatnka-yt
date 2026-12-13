"use client";

import React, { useState } from "react";
import { UploadCloud, Download, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import {
  parseMcqCsvText,
  parseFlashcardCsvText,
  type ParsedMcqRow,
  type ParsedFlashcardRow,
} from "@/lib/csv-smart-parser";

interface BulkCsvPanelProps {
  mode: "mcq" | "flashcards";
  /** Optional: attach imported MCQs to a specific Mock Test */
  mockTestId?: string;
  defaultSectionName?: string;
  /** Optional: attach imported MCQs/Flashcards directly into a Course Lesson */
  partId?: string;
  onImported?: (count: number) => void;
  onClose?: () => void;
  title?: string;
}

export function BulkCsvPanel({
  mode,
  mockTestId,
  defaultSectionName,
  partId,
  onImported,
  onClose,
  title,
}: BulkCsvPanelProps) {
  const [mcqRows, setMcqRows] = useState<ParsedMcqRow[]>([]);
  const [cardRows, setCardRows] = useState<ParsedFlashcardRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const totalRows = mode === "flashcards" ? cardRows.length : mcqRows.length;
  const errorCount =
    mode === "flashcards"
      ? cardRows.filter((r) => r.error).length
      : mcqRows.filter((r) => r.error).length;
  const validCount = totalRows - errorCount;

  const downloadSample = () => {
    const csv =
      mode === "flashcards"
        ? "front,back,hook\nArticle 324,Election Commission of India,3-2-4 = Free & Fair Elections\nISRO Chairman,Dr. V. Narayanan,Space Chief 2025-26"
        : "question,option_a,option_b,option_c,option_d,answer,explanation\nWho heads the Election Commission of India?,Chief Election Commissioner,Prime Minister,Chief Justice,Speaker,A,Article 324 establishes the Election Commission.\nWhere is ISRO headquarters located?,Bengaluru,Hyderabad,Chennai,Mumbai,Bengaluru,ISRO HQ is in Bengaluru.";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "flashcards" ? "instantka_flashcards_sample.csv" : "instantka_mcq_sample.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setStatus(null);
    if (mode === "flashcards") {
      setCardRows(parseFlashcardCsvText(text));
    } else {
      setMcqRows(parseMcqCsvText(text));
    }
    e.target.value = "";
  };

  const handleImport = async () => {
    if (validCount === 0) return;
    setImporting(true);
    setStatus(null);
    try {
      const targetType = mode === "flashcards" ? "flashcards" : mockTestId ? "mock" : "questions";
      const rows =
        mode === "flashcards"
          ? cardRows
              .filter((r) => !r.error)
              .map((r) => ({
                front_en: r.front_en,
                front_hi: r.front_hi,
                back_en: r.back_en,
                back_hi: r.back_hi,
                hook: r.hook,
              }))
          : mcqRows
              .filter((r) => !r.error)
              .map((r) => ({
                text_en: r.text_en,
                text_hi: r.text_hi,
                options: r.options,
                options_hi: r.options_hi,
                correct_index: r.correct_index,
                explanation_en: r.explanation_en,
                explanation_hi: r.explanation_hi,
                section_name: r.section_name || defaultSectionName || "",
                difficulty: r.difficulty,
              }));

      const res = await fetch("/api/admin/bulk-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          mockTestId,
          defaultSectionName,
          partId,
          rows,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Import failed");
      setStatus({ type: "ok", text: `Imported ${data.imported} rows successfully!` });
      setMcqRows([]);
      setCardRows([]);
      onImported?.(data.imported || rows.length);
    } catch (err) {
      setStatus({
        type: "err",
        text: err instanceof Error ? err.message : "Could not import CSV.",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-violet-200 dark:border-violet-500/30 bg-white dark:bg-[#141026] p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#141B5E] dark:text-white">
            {title || (mode === "flashcards" ? "Bulk CSV Upload (Flashcards)" : "Bulk CSV Upload (Any MCQ Format)")}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {mode === "flashcards"
              ? "Accepts any CSV with front/back, question/answer, or term/definition columns."
              : "Accepts any CSV format: Question + 4 Options + Answer (A/B/C/D, 1-4, 0-3, or exact option text)."}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={downloadSample}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-white/15 px-3 h-8 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Sample CSV
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4 w-4 text-slate-500" />
            </button>
          )}
        </div>
      </div>

      <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/[0.03] p-6 text-center cursor-pointer hover:border-violet-400 transition-colors">
        <UploadCloud className="h-7 w-7 text-violet-600 mb-1.5" />
        <p className="text-xs font-bold text-slate-800 dark:text-white">
          Click to choose any .CSV file
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          We auto-detect columns and preview every row before importing
        </p>
        <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
      </label>

      {status && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            status.type === "ok"
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
          }`}
        >
          {status.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {status.text}
        </div>
      )}

      {totalRows > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Preview: {validCount} ready {errorCount > 0 ? `• ${errorCount} skipped due to errors` : "• All valid"}
            </p>
            <button
              type="button"
              disabled={importing || validCount === 0}
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-4 h-9 disabled:opacity-50 cursor-pointer"
            >
              {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Import {validCount} {mode === "flashcards" ? "Flashcards" : "Questions"}
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/10 text-xs">
            {(mode === "flashcards" ? cardRows : mcqRows).slice(0, 40).map((r) => (
              <div
                key={r.rowNum}
                className={`px-3 py-2 flex items-start justify-between gap-3 ${
                  r.error ? "bg-rose-50/70 dark:bg-rose-500/10" : ""
                }`}
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-slate-400 mr-2">#{r.rowNum}</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {"text_en" in r ? r.text_en : r.front_en}
                  </span>
                  {"options" in r && !r.error && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Ans: <strong>{String.fromCharCode(65 + r.correct_index)}</strong> ({r.options[r.correct_index]})
                    </p>
                  )}
                </div>
                {r.error ? (
                  <span className="text-[11px] font-bold text-rose-600 shrink-0">{r.error}</span>
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
