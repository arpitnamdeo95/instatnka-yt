"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface AdminDoubt {
  id: string;
  studentName: string;
  studentEmail: string;
  lessonTitle: string;
  question: string;
  status: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export default function AdminDoubtsPage() {
  const [doubts, setDoubts] = useState<AdminDoubt[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "open" | "answered">("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadDoubts = () => {
    setLoading(true);
    fetch("/api/admin/doubts")
      .then((r) => r.json())
      .then((d) => setDoubts(d.doubts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadDoubts);
    return () => cancelAnimationFrame(raf);
  }, []);

  const sendReply = async (doubt: AdminDoubt) => {
    const text = (replyDrafts[doubt.id] || "").trim();
    if (!text) return;
    setSendingId(doubt.id);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/doubts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: doubt.id, reply: text }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setDoubts((prev) =>
          prev.map((item) =>
            item.id === doubt.id
              ? { ...item, status: "answered", reply: text, repliedAt: d.repliedAt }
              : item
          )
        );
        setReplyDrafts((prev) => ({ ...prev, [doubt.id]: "" }));
        setNotice({
          type: "ok",
          text: `Reply saved and emailed to ${doubt.studentName} (${doubt.studentEmail})!`,
        });
      } else {
        setNotice({ type: "err", text: d.error || "Could not send reply." });
      }
    } catch {
      setNotice({ type: "err", text: "Network error sending reply." });
    } finally {
      setSendingId(null);
    }
  };

  const visible = doubts.filter((d) => (filter === "all" ? true : d.status === filter));
  const openCount = doubts.filter((d) => d.status !== "answered").length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#141B5E] dark:text-white">
            Student Doubts Inbox
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Questions asked by Premium students. Replying saves the answer to their Dashboard and emails them automatically.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadDoubts} isLoading={loading}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {notice && (
        <div
          className={`rounded-2xl border p-4 text-sm font-semibold flex items-center gap-2.5 ${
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

      <div className="flex items-center gap-2">
        {[
          { id: "all" as const, label: `All (${doubts.length})` },
          { id: "open" as const, label: `Needs Reply (${openCount})` },
          { id: "answered" as const, label: `Answered (${doubts.length - openCount})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              filter === t.id
                ? "bg-[#6D28D9] text-white"
                : "bg-white dark:bg-[#161229] text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-slate-400">Loading student doubts...</Card>
      ) : visible.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <MessageSquare className="h-7 w-7 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-[#141B5E] dark:text-white">No student doubts here</p>
          <p className="text-xs text-slate-500">
            When Premium students ask questions from their Dashboard, they will appear right here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((d) => (
            <Card key={d.id} className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-[#141B5E] dark:text-white">
                    {d.studentName}{" "}
                    <span className="font-normal text-xs text-slate-400">({d.studentEmail})</span>
                  </p>
                  <p className="text-xs text-violet-600 dark:text-violet-300 font-semibold mt-0.5">
                    Topic: {d.lessonTitle} • {new Date(d.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    d.status === "answered"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {d.status === "answered" ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Answered
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" /> Needs Reply
                    </>
                  )}
                </span>
              </div>

              <div className="rounded-2xl bg-[#F6F5FB] dark:bg-white/[0.04] p-4 text-sm text-[#181A1F] dark:text-slate-100 leading-relaxed">
                {d.question}
              </div>

              {d.reply && (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-4 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                  <strong className="block text-[11px] uppercase mb-1">Your Reply:</strong>
                  {d.reply}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={replyDrafts[d.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))
                  }
                  placeholder={d.reply ? "Update your reply..." : "Type your clear answer here..."}
                  className="flex-1 h-10 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-sm text-[#181A1F] dark:text-white"
                />
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={sendingId === d.id}
                  onClick={() => sendReply(d)}
                >
                  <Send className="h-3.5 w-3.5" /> Send Reply &amp; Email
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
