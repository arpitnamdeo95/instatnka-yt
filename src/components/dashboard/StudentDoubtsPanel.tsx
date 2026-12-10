"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquarePlus,
  Send,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface DoubtItem {
  id: string;
  lessonTitle: string;
  question: string;
  status: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

interface StudentDoubtsPanelProps {
  hasPurchased: boolean;
  priceInr: number;
  lessonTitles: string[];
  onUnlockClick: () => void;
}

export function StudentDoubtsPanel({
  hasPurchased,
  priceInr,
  lessonTitles,
  onUnlockClick,
}: StudentDoubtsPanelProps) {
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [loading, setLoading] = useState(hasPurchased);
  const [lessonTitle, setLessonTitle] = useState(lessonTitles[0] || "General 2026 Current Affairs");
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!hasPurchased) return;
    fetch("/api/student/doubts")
      .then((r) => (r.ok ? r.json() : { doubts: [] }))
      .then((d) => setDoubts(d.doubts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [hasPurchased]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/student/doubts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonTitle, question: question.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.doubt) {
        setDoubts((prev) => [d.doubt, ...prev]);
        setQuestion("");
        setNotice({
          type: "ok",
          text: "Your doubt has been sent to our mentor team! You'll get an email as soon as they reply.",
        });
      } else {
        setNotice({ type: "err", text: d.error || "Could not submit your doubt." });
      }
    } catch {
      setNotice({ type: "err", text: "Network error sending doubt." });
    } finally {
      setSubmitting(false);
    }
  };

  if (!hasPurchased) {
    return (
      <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-amber-300/60 dark:border-amber-400/25 p-8 text-center space-y-4 shadow-sm">
        <span className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-[#141B5E] flex items-center justify-center shadow-md">
          <Lock className="h-7 w-7" />
        </span>
        <div className="space-y-1.5 max-w-md mx-auto">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-0.5 text-xs font-extrabold">
            <Crown className="h-3.5 w-3.5" /> Premium Mentor Support
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white">
            Ask a Doubt — Premium Members Only
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Upgrade to Premium to ask unlimited lesson doubts directly from your Dashboard and receive personal replies by email.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={onUnlockClick}>
          <Crown className="h-4 w-4" /> Buy Premium — ₹{priceInr}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold text-[#141B5E] dark:text-white">
          Ask a Doubt
        </h2>
        <p className="text-sm text-slate-500">
          Stuck on a date, article, or scheme? Ask our team directly—answers appear here and in your email.
        </p>
      </div>

      {notice && (
        <div
          className={`rounded-2xl border p-4 text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${
            notice.type === "ok"
              ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-500/15 border-rose-300 text-rose-800 dark:text-rose-200"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Submit Doubt Form */}
      <SpotlightCard
        maxTilt={2}
        className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 shadow-sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#141B5E] dark:text-white">
            <MessageSquarePlus className="h-4 w-4 text-[#2563EB]" /> Post a New Question
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              Which Lesson or Topic?
            </label>
            <select
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0B101B] text-xs sm:text-sm font-semibold text-[#141B5E] dark:text-white"
            >
              <option value="General 2026 Current Affairs">General 2026 Current Affairs</option>
              {lessonTitles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">Your Question</label>
            <textarea
              rows={3}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: What is the difference between Repo Rate and Standing Deposit Facility (SDF)?"
              className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F6F7FA] dark:bg-[#0B101B] p-3.5 text-sm text-[#181A1F] dark:text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <Button type="submit" variant="primary" size="md" isLoading={submitting}>
            <Send className="h-4 w-4" /> Send Doubt to Mentor
          </Button>
        </form>
      </SpotlightCard>

      {/* Past Doubts List */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#141B5E] dark:text-white">
          Your Submitted Doubts ({doubts.length})
        </h3>

        {loading ? (
          <p className="text-xs text-slate-400">Loading your doubts...</p>
        ) : doubts.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#121A2B] border border-dashed border-black/10 dark:border-white/10 p-6 text-center text-xs text-slate-400">
            No doubts asked yet. Use the form above whenever you need help!
          </div>
        ) : (
          doubts.map((d) => (
            <div
              key={d.id}
              className="rounded-[24px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-bold">
                  {d.lessonTitle}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    d.status === "answered"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {d.status === "answered" ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Answered
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" /> Waiting for Reply
                    </>
                  )}
                </span>
              </div>

              <p className="text-sm font-semibold text-[#141B5E] dark:text-white leading-relaxed">
                {d.question}
              </p>

              {d.reply && (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Mentor Reply
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {d.reply}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
