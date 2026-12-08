"use client";

import React, { useEffect, useState } from "react";
import { Star, Plus, Trash2, BookmarkCheck } from "lucide-react";

interface CramFact {
  id: string;
  tag: string;
  text: string;
  starred: boolean;
}

const DEFAULT_FACTS: CramFact[] = [
  {
    id: "f1",
    tag: "Polity",
    text: "Article 148: CAG of India (6 yrs / 65 yrs age) • Article 324: Election Commission of India.",
    starred: true,
  },
  {
    id: "f2",
    tag: "Economy",
    text: "Primary Deficit = Fiscal Deficit − Interest Payments. RBI Inflation target = 4% (±2%).",
    starred: true,
  },
  {
    id: "f3",
    tag: "Sci-Tech",
    text: "India's Net-Zero target: 2070 • 500 GW non-fossil capacity by 2030 • Gaganyaan uses HLVM3.",
    starred: false,
  },
];

export function CramSheetWidget({ userId }: { userId: string }) {
  const storageKey = `instantka_cram_sheet_${userId || "guest"}`;
  const [facts, setFacts] = useState<CramFact[]>(DEFAULT_FACTS);
  const [newText, setNewText] = useState("");
  const [newTag, setNewTag] = useState("Polity");
  const [onlyStarred, setOnlyStarred] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as CramFact[];
          if (Array.isArray(parsed) && parsed.length > 0) setFacts(parsed);
        }
      } catch {
        // keep defaults
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  const persist = (next: CramFact[]) => {
    setFacts(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const item: CramFact = {
      id: `f_${Date.now()}`,
      tag: newTag,
      text: newText.trim(),
      starred: true,
    };
    persist([item, ...facts]);
    setNewText("");
  };

  const toggleStar = (id: string) => {
    persist(facts.map((f) => (f.id === id ? { ...f, starred: !f.starred } : f)));
  };

  const removeFact = (id: string) => {
    persist(facts.filter((f) => f.id !== id));
  };

  const visible = onlyStarred ? facts.filter((f) => f.starred) : facts;

  return (
    <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.04] dark:border-white/[0.07] shadow-[0_10px_40px_-15px_rgba(15,23,42,0.08)] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#181A1F] dark:text-white flex items-center gap-2">
            <BookmarkCheck className="h-4 w-4 text-amber-500" /> Exam-Eve Cram Sheet
          </h2>
          <p className="text-[11px] text-slate-400">Star tricky dates, articles &amp; facts for last-night revision</p>
        </div>
        <button
          type="button"
          onClick={() => setOnlyStarred((v) => !v)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
            onlyStarred
              ? "bg-amber-400 text-[#181A1F]"
              : "bg-[#F2F3F7] dark:bg-white/10 text-slate-600 dark:text-slate-300"
          }`}
        >
          ★ Starred ({facts.filter((f) => f.starred).length})
        </button>
      </div>

      <form onSubmit={addFact} className="flex flex-col sm:flex-row gap-2">
        <select
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          className="h-9 px-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#F6F7FA] dark:bg-white/5 text-xs font-semibold shrink-0"
        >
          <option value="Polity">Polity</option>
          <option value="Economy">Economy</option>
          <option value="Sci-Tech">Sci-Tech</option>
          <option value="Awards">Awards</option>
          <option value="Summits">Summits</option>
          <option value="Schemes">Schemes</option>
        </select>
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a tricky fact, date, or scheme to revise before exam..."
          className="flex-1 h-9 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#F6F7FA] dark:bg-white/5 text-xs focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 h-9 px-4 rounded-xl bg-[#181A1F] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" /> Save
        </button>
      </form>

      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        {visible.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No starred facts yet.</p>
        ) : (
          visible.map((f) => (
            <div
              key={f.id}
              className="rounded-2xl bg-[#F8F9FB] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] px-3.5 py-2.5 flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <span className="inline-block rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 px-2 py-0.5 text-[10px] font-bold">
                  {f.tag}
                </span>
                <p className="text-xs text-[#181A1F] dark:text-slate-200 leading-relaxed">
                  {f.text}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleStar(f.id)}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    f.starred ? "text-amber-500" : "text-slate-400 hover:text-amber-500"
                  }`}
                  title="Star fact"
                >
                  <Star className={`h-3.5 w-3.5 ${f.starred ? "fill-current" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => removeFact(f.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 cursor-pointer"
                  title="Delete fact"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
