"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Check, Pencil, Sparkles, Target, X } from "lucide-react";

interface ExamGoal {
  examName: string;
  examDate: string; // YYYY-MM-DD
}

interface ExamCountdownWidgetProps {
  userId: string;
  completedCount: number;
  totalParts: number;
}

const PRESET_EXAMS = [
  "Kerala PSC",
  "UPSC Prelims",
  "SSC CGL",
  "IBPS / Banking",
  "RRB NTPC",
];

function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDaysUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ExamCountdownWidget({
  userId,
  completedCount,
  totalParts,
}: ExamCountdownWidgetProps) {
  const storageKey = `instantka_exam_goal_${userId || "guest"}`;
  const [goal, setGoal] = useState<ExamGoal | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("Kerala PSC");
  const [draftDate, setDraftDate] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ExamGoal>;
          if (parsed.examName && parsed.examDate) {
            setGoal({ examName: parsed.examName, examDate: parsed.examDate });
            setDraftName(parsed.examName);
            setDraftDate(parsed.examDate);
          }
        }
      } catch {
        // ignore storage errors
      }
      setMounted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    if (!cleanName || !draftDate) return;
    const next: ExamGoal = { examName: cleanName, examDate: draftDate };
    setGoal(next);
    setEditing(false);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleClear = () => {
    setGoal(null);
    setEditing(false);
    setDraftDate("");
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
  };

  if (!mounted) {
    return null;
  }

  const remainingParts = Math.max(0, totalParts - completedCount);

  // Editing form state
  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="rounded-[24px] bg-white dark:bg-[#142620] border border-[#A54B22]/25 dark:border-blue-400/25 p-4 sm:p-5 shadow-xs space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-xl bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] flex items-center justify-center">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#14382C] dark:text-white leading-tight">
                Set Your Target Exam
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                We&apos;ll calculate your daily lesson pace automatically.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Close exam goal editor"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[#ECE4D0] dark:hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_EXAMS.map((preset) => {
            const active = draftName.trim().toLowerCase() === preset.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setDraftName(preset)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#A54B22] text-white"
                    : "bg-[#ECE4D0] dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15"
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Exam Name
            </label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="e.g. Kerala PSC Degree Level"
              maxLength={48}
              required
              className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-[#F6F0E3] dark:bg-white/5 px-3 text-sm text-[#14382C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A54B22]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Exam Date
            </label>
            <input
              type="date"
              value={draftDate}
              min={getTodayIsoLocal()}
              onChange={(e) => setDraftDate(e.target.value)}
              required
              className="w-full h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-[#F6F0E3] dark:bg-white/5 px-3 text-sm text-[#14382C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A54B22]"
            />
          </div>
          <div className="sm:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 h-10 rounded-xl bg-[#A54B22] hover:bg-[#8C3E1B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" /> Save Goal
            </button>
            {goal && (
              <button
                type="button"
                onClick={handleClear}
                className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </form>
    );
  }

  // Empty prompt state (compact 1-row banner)
  if (!goal) {
    return (
      <div className="rounded-[24px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] px-4 py-3.5 sm:px-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] flex items-center justify-center shrink-0">
            <CalendarClock className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#14382C] dark:text-white truncate">
              Preparing for an upcoming exam?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set your target exam date to get a personal countdown &amp; daily lesson pace.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="px-3.5 py-2 rounded-xl bg-[#A54B22]/10 hover:bg-[#A54B22] text-[#A54B22] hover:text-white dark:bg-[#14382C]/15 dark:text-[#E6A63A] dark:hover:bg-[#14382C] dark:hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
        >
          <Target className="h-3.5 w-3.5" /> Set Exam Date
        </button>
      </div>
    );
  }

  // Active countdown state
  const daysLeft = getDaysUntil(goal.examDate);
  const perDay = daysLeft > 0 ? Math.max(1, Math.ceil(remainingParts / daysLeft)) : remainingParts;
  const spareDays = daysLeft - remainingParts;

  let paceMessage: string;
  if (daysLeft < 0) {
    paceMessage = "Your exam date has passed — update it to your next target exam.";
  } else if (daysLeft === 0) {
    paceMessage = `Best of luck for ${goal.examName} today! Stay calm and trust your prep.`;
  } else if (totalParts > 0 && remainingParts === 0) {
    paceMessage = "All course lessons completed! Use the remaining days for revision & mocks.";
  } else if (remainingParts <= daysLeft) {
    paceMessage =
      spareDays > 0
        ? `Finish 1 lesson/day to complete all ${remainingParts} remaining lessons with ${spareDays} revision ${spareDays === 1 ? "day" : "days"} to spare.`
        : `Finish 1 lesson/day to complete all ${remainingParts} remaining lessons right on time.`;
  } else {
    paceMessage = `Complete ${perDay} lessons/day to finish all ${remainingParts} remaining lessons before your exam.`;
  }

  const urgencyBadge =
    daysLeft < 0
      ? "bg-[#ECE4D0] text-slate-600 dark:bg-white/10 dark:text-slate-300"
      : daysLeft <= 7
      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      : "bg-[#A54B22]/12 text-[#A54B22] dark:bg-[#14382C]/20 dark:text-[#E6A63A]";

  return (
    <div className="rounded-[24px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.08] px-4 py-3.5 sm:px-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div
          className={`px-3 py-2 rounded-2xl text-center shrink-0 min-w-[74px] ${urgencyBadge}`}
        >
          <p className="font-serif text-xl font-extrabold leading-none">
            {daysLeft < 0 ? "Done" : daysLeft === 0 ? "Today" : daysLeft}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wide mt-0.5">
            {daysLeft < 0 ? "Passed" : daysLeft === 0 ? "Exam Day" : daysLeft === 1 ? "Day Left" : "Days Left"}
          </p>
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="text-sm font-bold text-[#14382C] dark:text-white truncate">
              {goal.examName}
            </h3>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              • {formatReadableDate(goal.examDate)}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#A54B22] dark:text-[#E6A63A] shrink-0" />
            <span>{paceMessage}</span>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setDraftName(goal.examName);
          setDraftDate(goal.examDate);
          setEditing(true);
        }}
        className="self-start sm:self-center px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#A54B22] hover:text-[#A54B22] dark:hover:text-[#E6A63A] inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
      >
        <Pencil className="h-3 w-3" /> Edit
      </button>
    </div>
  );
}
