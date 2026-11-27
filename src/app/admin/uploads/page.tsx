"use client";

import React, { useState } from "react";
import Papa from "papaparse";
import { UploadCloud, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ParsedRow {
  rowNum: number;
  text_en: string;
  text_hi: string;
  correct_index: string;
  raw: Record<string, string>;
  error?: string;
}

export default function AdminUploadsPage() {
  const [targetType, setTargetType] = useState<"questions" | "flashcards" | "mock">("questions");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState("");

  const downloadTemplate = () => {
    const headers =
      targetType === "flashcards"
        ? "front_en,front_hi,back_en,back_hi\nArticle 324,अनुच्छेद 324,Election Commission,चुनाव आयोग"
        : "text_en,text_hi,option_a_en,option_b_en,option_c_en,option_d_en,correct_index,explanation_en\nWho heads ECI?,ECI का प्रमुख कौन?,CEC,PM,CJI,CAG,0,Article 324";
    const blob = new Blob([headers], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `instantka_${targetType}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validated: ParsedRow[] = results.data.map((r, i) => {
          const textEn = r.text_en || r.front_en || "";
          const textHi = r.text_hi || r.front_hi || "";
          const correct = r.correct_index ?? "";
          let error: string | undefined;

          if (!textEn.trim()) error = "Missing English text";
          else if (
            targetType !== "flashcards" &&
            !["0", "1", "2", "3"].includes(correct.trim())
          ) {
            error = "correct_index must be 0, 1, 2, or 3";
          }

          return {
            rowNum: i + 1,
            text_en: textEn,
            text_hi: textHi,
            correct_index: correct,
            raw: r,
            error,
          };
        });
        setRows(validated);
        setImportResult("");
      },
    });
  };

  const errorCount = rows.filter((r) => r.error).length;

  const handleImport = async () => {
    setImporting(true);
    setImportResult("");
    try {
      const res = await fetch("/api/admin/bulk-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          rows: rows.filter((r) => !r.error).map((r) => r.raw),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setImportResult(`Successfully imported ${data.imported} rows!`);
      } else {
        setImportResult(data.error || "Import failed (check admin session / Supabase config).");
      }
    } catch {
      setImportResult("Network error during import.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Bulk CSV Upload
          </h1>
          <p className="text-sm text-slate-500">
            Import questions, flashcards, or mock test questions with row-by-row validation preview.
          </p>
        </div>
        <Button variant="outline" onClick={downloadTemplate}>
          <Download className="h-4 w-4" /> Download CSV Template
        </Button>
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {(["questions", "flashcards", "mock"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setTargetType(type);
                setRows([]);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize cursor-pointer ${
                targetType === type
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {type === "mock" ? "Mock Test Questions" : type}
            </button>
          ))}
        </div>

        <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center cursor-pointer hover:border-indigo-400">
          <UploadCloud className="h-8 w-8 text-indigo-600 mb-2" />
          <p className="font-semibold text-slate-800 text-sm">
            Click to choose a CSV file (English & Hindi supported)
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Preview & validate rows before importing to database
          </p>
          <input type="file" accept=".csv" onChange={handleFile} className="hidden" />
        </label>
      </Card>

      {rows.length > 0 && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-slate-900">
                Preview ({rows.length} rows)
              </h2>
              {errorCount > 0 ? (
                <Badge variant="danger">{errorCount} Errors</Badge>
              ) : (
                <Badge variant="success">All Valid</Badge>
              )}
            </div>
            <Button
              variant="teal"
              disabled={errorCount > 0}
              isLoading={importing}
              onClick={handleImport}
            >
              Import {rows.length - errorCount} Valid Rows
            </Button>
          </div>
          {importResult && (
            <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 p-3 rounded-xl">
              {importResult}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">English</th>
                  <th className="px-3 py-2">Hindi</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.rowNum}>
                    <td className="px-3 py-2.5 font-mono">{r.rowNum}</td>
                    <td className="px-3 py-2.5 max-w-xs truncate">{r.text_en || "—"}</td>
                    <td className="px-3 py-2.5 max-w-xs truncate">{r.text_hi || "—"}</td>
                    <td className="px-3 py-2.5">
                      {r.error ? (
                        <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                          <AlertCircle className="h-3.5 w-3.5" /> {r.error}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
