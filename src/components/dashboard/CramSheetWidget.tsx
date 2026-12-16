"use client";

import React, { useEffect, useState } from "react";
import { Star, Plus, Trash2, BookmarkCheck, Copy, Check } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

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

const TOPIC_TAGS = ["Polity", "Economy", "Sci-Tech", "Awards", "Summits", "Schemes"];

export function CramSheetWidget({ userId }: { userId: string }) {
  const storageKey = `instantka_cram_sheet_${userId || "guest"}`;
  const [facts, setFacts] = useState<CramFact[]>(DEFAULT_FACTS);
  const [newText, setNewText] = useState("");
  const [newTag, setNewTag] = useState("Polity");
  const [filter, setFilter] = useState<string>("all");
  const [copied, setCopied] = useState(false);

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

  const visible = facts.filter((f) => {
    if (filter === "starred") return f.starred;
    if (filter === "all") return true;
    return f.tag === filter;
  });

  const handleCopyAll = () => {
    const text = visible.map((f) => `[${f.tag}] ${f.text}`).join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SpotlightCard
      maxTilt={0}
      className="h-full rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_40px_-15px_rgba(15,23,42,0.09)] p-6"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
              <span className="h-7 w-7 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
                <BookmarkCheck className="h-4 w-4" />
              </span>
              Exam-Eve Cram Sheet
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Your personal 1-page vault of tricky dates, articles &amp; hooks
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAll}
            title="Copy Cram Sheet to clipboard"
            className="inline-flex items-center gap-1 rounded-full bg-[#F6F0E3] dark:bg-white/10 hover:bg-[#14382C] hover:text-white px-3 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-200 transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied!" : "Copy Sheet"}
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: `All (${facts.length})` },
            { id: "starred", label: `★ Starred (${facts.filter((f) => f.starred).length})` },
            ...TOPIC_TAGS.slice(0, 3).map((t) => ({ id: t, label: t })),
          ].map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#14382C] dark:bg-[#A54B22] text-white"
                    : "bg-[#ECE4D0] dark:bg-white/[0.05] text-slate-500 dark:text-slate-300 hover:bg-slate-200/70"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={addFact} className="flex flex-col sm:flex-row gap-2">
          <select
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            className="h-9 px-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-[#0E1C17] text-xs font-semibold shrink-0"
          >
            {TOPIC_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Add a date, article, or scheme..."
            className="flex-1 h-9 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-[#0E1C17] text-xs focus:outline-none focus:border-[#A54B22]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 h-9 px-3.5 rounded-xl bg-[#14382C] dark:bg-[#A54B22] text-white text-xs font-bold hover:bg-[#A54B22] transition-colors cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {visible.length === 0 ? (
            <p className="text-xs text-slate-400 py-5 text-center">
              No matching facts in this filter yet.
            </p>
          ) : (
            visible.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] px-3.5 py-2.5 flex items-start justify-between gap-2.5 hover:border-[#A54B22]/30 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block rounded-full bg-[#A54B22]/10 text-[#A54B22] dark:text-[#E6A63A] px-2 py-0.5 text-[10px] font-bold">
                    {f.tag}
                  </span>
                  <p className="text-xs text-[#181A1F] dark:text-slate-200 leading-relaxed">
                    {f.text}
                  </p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleStar(f.id)}
                    className={`p-1.5 rounded-lg cursor-pointer transition-transform hover:scale-110 ${
                      f.starred ? "text-amber-500" : "text-slate-400 hover:text-amber-500"
                    }`}
                    title="Star fact"
                  >
                    <Star className={`h-3.5 w-3.5 ${f.starred ? "fill-current" : ""}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFact(f.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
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
    </SpotlightCard>
  );
}
