"use client";

import React, { useCallback, useEffect, useState } from "react";
import Papa from "papaparse";
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Upload,
} from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import type { MicroGkModule, MicroGkQuestion } from "@/lib/microgk-seed";
import type { CsvImportRow } from "@/lib/microgk-db";

const SAMPLE_CSV = `category_slug,category_title,module_slug,module_title,period_label,is_free_sample,is_addon_top500,question_text,recall_prompt,option_a,option_b,option_c,option_d,correct_option,fact_1,fact_2,fact_3,confusion_note,image_url,source_url,fact_checked_date,language
kerala,Kerala,kerala-feb-2026,Kerala February 2026,KERALA · FEBRUARY 2026,false,false,Sample question text here?,Short recall prompt?,Option A,Option B,Option C,Option D,C,Fact one,Fact two,Fact three,Do not confuse note,,,2026-02-15,en`;

export default function MicroGkAdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [source, setSource] = useState<"database" | "seed">("seed");
  const [modules, setModules] = useState<MicroGkModule[]>([]);
  const [questions, setQuestions] = useState<MicroGkQuestion[]>([]);
  const [funnel, setFunnel] = useState({
    landed: 0,
    answeredQ1: 0,
    finishedSample: 0,
    openedCheckout: 0,
    paid: 0,
  });
  const [loadingData, setLoadingData] = useState(false);

  // CSV Import state
  const [csvText, setCsvText] = useState("");
  const [previewRows, setPreviewRows] = useState<CsvImportRow[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [importStatus, setImportStatus] = useState("");
  const [importing, setImporting] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [impRes, funRes] = await Promise.all([
        fetch("/api/admin/microgk/import"),
        fetch("/api/admin/microgk/funnel"),
      ]);
      if (impRes.ok) {
        const d = await impRes.json();
        setSource(d.source || "seed");
        setModules(Array.isArray(d.modules) ? d.modules : []);
        setQuestions(Array.isArray(d.questions) ? d.questions : []);
      }
      if (funRes.ok) {
        const f = await funRes.json();
        setFunnel({
          landed: Number(f.landed || 0),
          answeredQ1: Number(f.answeredQ1 || 0),
          finishedSample: Number(f.finishedSample || 0),
          openedCheckout: Number(f.openedCheckout || 0),
          paid: Number(f.paid || 0),
        });
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/microgk/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        if (d.authenticated) loadAdminData();
      })
      .finally(() => setAuthChecked(true));
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/microgk/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError("Incorrect admin password.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    loadAdminData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/microgk/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const parseCsv = (raw: string) => {
    setCsvText(raw);
    setImportStatus("");
    if (!raw.trim()) {
      setPreviewRows([]);
      setParseErrors([]);
      return;
    }
    const parsed = Papa.parse<Record<string, string>>(raw.trim(), {
      header: true,
      skipEmptyLines: true,
    });
    const errors: string[] = [];
    const rows: CsvImportRow[] = [];

    parsed.data.forEach((item, idx) => {
      const rowNum = idx + 2;
      const correct = (item.correct_option || "").trim().toUpperCase();
      if (!item.module_slug || !item.question_text || !item.option_a || !item.option_b || !item.option_c || !item.option_d) {
        errors.push(`Row ${rowNum}: Missing module_slug, question_text, or options A–D.`);
        return;
      }
      if (!["A", "B", "C", "D"].includes(correct)) {
        errors.push(`Row ${rowNum}: correct_option must be A, B, C, or D.`);
        return;
      }
      rows.push({
        category_slug: (item.category_slug || "kerala").trim().toLowerCase(),
        category_title: (item.category_title || "Kerala").trim(),
        module_slug: item.module_slug.trim().toLowerCase(),
        module_title: (item.module_title || item.module_slug).trim(),
        period_label: (item.period_label || "KERALA · 2026").trim(),
        is_free_sample: String(item.is_free_sample || "").toLowerCase() === "true",
        is_addon_top500: String(item.is_addon_top500 || "").toLowerCase() === "true",
        question_text: item.question_text.trim(),
        recall_prompt: item.recall_prompt?.trim() || undefined,
        option_a: item.option_a.trim(),
        option_b: item.option_b.trim(),
        option_c: item.option_c.trim(),
        option_d: item.option_d.trim(),
        correct_option: correct as "A" | "B" | "C" | "D",
        fact_1: item.fact_1?.trim() || undefined,
        fact_2: item.fact_2?.trim() || undefined,
        fact_3: item.fact_3?.trim() || undefined,
        confusion_note: item.confusion_note?.trim() || undefined,
        image_url: item.image_url?.trim() || undefined,
        source_url: item.source_url?.trim() || undefined,
        fact_checked_date: item.fact_checked_date?.trim() || undefined,
        language: item.language?.trim() === "ml" ? "ml" : "en",
      });
    });

    setPreviewRows(rows);
    setParseErrors(errors);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => parseCsv(String(reader.result || ""));
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (previewRows.length === 0) return;
    setImporting(true);
    setImportStatus("");
    try {
      const res = await fetch("/api/admin/microgk/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: previewRows }),
      });
      const d = await res.json();
      if (!res.ok) {
        setImportStatus(d.error || "Import failed.");
      } else {
        setImportStatus(`Imported ${d.importedCount} questions into Supabase.`);
        setCsvText("");
        setPreviewRows([]);
        loadAdminData();
      }
    } finally {
      setImporting(false);
    }
  };

  const handleTogglePublish = async (
    target: "module" | "question",
    id: string,
    nextPublished: boolean
  ) => {
    const res = await fetch("/api/admin/microgk/import", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target, id, published: nextPublished }),
    });
    if (res.ok) {
      loadAdminData();
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "microgk-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6">
        <p className="text-base">Checking admin session…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div
        className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6"
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl bg-[#ECE4D0] border border-[#14382C]/15 p-6 space-y-5"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A54B22]">
              <Lock className="h-3.5 w-3.5" /> {microgkConfig.brandName} Admin
            </span>
            <h1
              className="text-2xl font-bold text-[#14382C]"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              Sign in to manage content
            </h1>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-pw" className="block text-sm font-semibold">
              Admin password
            </label>
            <input
              id="admin-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter MICROGK_ADMIN_PASSWORD"
              className="w-full h-12 rounded-xl bg-white border border-[#14382C]/20 px-4 text-base focus:outline-none focus:border-[#14382C]"
            />
          </div>

          {authError && (
            <p className="text-sm font-medium text-[#A54B22]">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold cursor-pointer"
          >
            Enter Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] py-8 px-4 sm:px-6"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-3xl bg-[#14382C] text-[#F6F0E3] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E6A63A]">
              {microgkConfig.brandName} · Content &amp; CSV Importer
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold mt-1"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              Modules &amp; Questions Admin
            </h1>
            <p className="text-sm text-[#A9C4AA] mt-1">
              Data source: <strong>{source === "database" ? "Supabase Postgres" : "Local Seed Fallback (apply migration 20261216000001_microgk_schema.sql)"}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </header>

        {/* Ad Conversion Funnel */}
        <section className="rounded-3xl bg-white border border-[#14382C]/10 p-6 space-y-4">
          <h2
            className="text-xl font-bold text-[#14382C]"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Ad Funnel (Unique Guests)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "Landed", value: funnel.landed },
              { label: "Answered Q1", value: funnel.answeredQ1 },
              { label: "Finished Sample", value: funnel.finishedSample },
              { label: "Opened Checkout", value: funnel.openedCheckout },
              { label: "Paid", value: funnel.paid },
            ].map((step) => (
              <div
                key={step.label}
                className="rounded-2xl bg-[#F6F0E3] border border-[#14382C]/10 p-4 space-y-1"
              >
                <p className="text-xs font-semibold text-[#14382C]/70">{step.label}</p>
                <p className="text-2xl font-bold text-[#14382C]">{step.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CSV Import Section */}
        <section className="rounded-3xl bg-white border border-[#14382C]/10 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-xl font-bold text-[#14382C]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Import Questions via CSV
              </h2>
              <p className="text-sm text-[#14382C]/70">
                Upload or paste verified questions, preview them below, then import to Postgres.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadTemplate}
              className="min-h-[44px] px-4 rounded-xl bg-[#ECE4D0] text-[#14382C] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4" /> Download CSV Template
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="min-h-[44px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Upload className="h-4 w-4" /> Choose CSV File
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-xs text-[#14382C]/60">
              or paste CSV rows directly below
            </span>
          </div>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => parseCsv(e.target.value)}
            placeholder="Paste CSV with header row here..."
            className="w-full rounded-2xl bg-[#F6F0E3]/60 border border-[#14382C]/15 p-3.5 text-xs font-mono focus:outline-none focus:border-[#14382C]"
          />

          {parseErrors.length > 0 && (
            <div className="rounded-2xl bg-[#F5DDD1] p-4 text-sm text-[#A54B22] space-y-1">
              <p className="font-semibold">Fix these rows before importing:</p>
              {parseErrors.map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
            </div>
          )}

          {previewRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#14382C]">
                  Preview ({previewRows.length} valid row{previewRows.length === 1 ? "" : "s"})
                </p>
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleImport}
                  className="min-h-[44px] px-5 rounded-xl bg-[#14382C] text-[#F6F0E3] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#A9C4AA]" />
                  {importing ? "Importing…" : `Import ${previewRows.length} Questions`}
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#14382C]/15">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#ECE4D0] text-[#14382C]">
                    <tr>
                      <th className="p-2.5">Module</th>
                      <th className="p-2.5">Question</th>
                      <th className="p-2.5">Correct</th>
                      <th className="p-2.5">Lang</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#14382C]/10">
                    {previewRows.slice(0, 10).map((r, i) => (
                      <tr key={i}>
                        <td className="p-2.5 font-mono">{r.module_slug}</td>
                        <td className="p-2.5">{r.question_text}</td>
                        <td className="p-2.5 font-bold">{r.correct_option}</td>
                        <td className="p-2.5 uppercase">{r.language || "en"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importStatus && (
            <p className="rounded-xl bg-[#A9C4AA]/30 text-[#14382C] px-4 py-2.5 text-sm font-semibold">
              {importStatus}
            </p>
          )}
        </section>

        {/* Published / Unpublished Modules & Questions */}
        <section className="rounded-3xl bg-white border border-[#14382C]/10 p-6 space-y-4">
          <h2
            className="text-xl font-bold text-[#14382C]"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Modules ({modules.length}) &amp; Questions ({questions.length})
          </h2>

          {loadingData ? (
            <p className="text-sm text-[#14382C]/60">Loading…</p>
          ) : (
            <div className="space-y-3">
              {modules.map((m) => {
                const modQs = questions.filter((q) => q.moduleId === m.id);
                return (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-[#F6F0E3]/60 border border-[#14382C]/10 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-base font-bold text-[#14382C]">
                          {m.title}{" "}
                          <span className="text-xs font-mono font-normal text-[#14382C]/60">
                            ({m.slug})
                          </span>
                        </p>
                        <p className="text-xs text-[#14382C]/70">
                          {m.isFreeSample ? "Free Sample" : "Paid Module"} · {modQs.length} questions · {m.language.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish("module", m.id, !m.published)}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          m.published
                            ? "bg-[#A9C4AA]/40 text-[#14382C]"
                            : "bg-[#F5DDD1] text-[#A54B22]"
                        }`}
                      >
                        {m.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        {m.published ? "Published" : "Unpublished"}
                      </button>
                    </div>

                    {modQs.length === 0 ? (
                      <p className="text-xs text-[#A54B22]">
                        No questions imported yet for this module. Upload a CSV above to populate it.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {modQs.map((q) => (
                          <div
                            key={q.id}
                            className="rounded-xl bg-white px-3.5 py-2.5 border border-[#14382C]/10 flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="truncate font-medium text-[#14382C]">
                              {q.questionText}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish("question", q.id, !q.published)}
                              className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 cursor-pointer ${
                                q.published
                                  ? "bg-[#A9C4AA]/35 text-[#14382C]"
                                  : "bg-[#F5DDD1] text-[#A54B22]"
                              }`}
                            >
                              {q.published ? "Published" : "Hidden"}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
