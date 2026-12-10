"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, Send, Trash2, CheckCircle2, Mail, Sparkles, Timer } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface BannerData {
  id: string;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  createdAt: string;
}

interface HistoryItem {
  id: string;
  action: string;
  title: string;
  message: string;
  sentCount: number;
  createdAt: string;
}

export default function AdminBroadcastPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeBanner, setActiveBanner] = useState<BannerData | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [enrolledCount, setEnrolledCount] = useState(0);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Open Course");
  const [ctaHref, setCtaHref] = useState("/course");
  const [sendEmailBlast, setSendEmailBlast] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [trialCoupon, setTrialCoupon] = useState("");
  const [sendingTrials, setSendingTrials] = useState(false);

  const handleSendTrialReminders = async () => {
    setSendingTrials(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/cron/trial-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: trialCoupon.trim() || undefined }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatusMsg(
          `Trial reminders complete! Sent ${d.day2Sent || 0} Day-2 emails and ${d.day3Sent || 0} Day-3 emails.`
        );
      } else {
        setStatusMsg(d.error || "Could not send trial reminder emails.");
      }
    } catch {
      setStatusMsg("Network error while sending trial reminders.");
    } finally {
      setSendingTrials(false);
    }
  };

  const load = () => {
    setLoading(true);
    fetch("/api/admin/broadcast")
      .then((r) => r.json())
      .then((d) => {
        setActiveBanner(d.activeBanner || null);
        setHistory(d.history || []);
        setEnrolledCount(d.enrolledCount || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(load);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSaving(true);
    setStatusMsg("");
    const res = await fetch("/api/admin/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        message: message.trim(),
        ctaLabel: ctaLabel.trim(),
        ctaHref: ctaHref.trim() || "/course",
        sendEmailBlast,
      }),
    });
    const d = await res.json();
    setSaving(false);
    if (res.ok) {
      setStatusMsg(
        sendEmailBlast
          ? `Live banner published & emailed to ${d.sentCount}/${d.totalRecipients} enrolled students via Resend!`
          : "Live dashboard announcement banner published!"
      );
      setTitle("");
      setMessage("");
      setSendEmailBlast(false);
      load();
    } else {
      setStatusMsg(d.error || "Could not publish announcement.");
    }
  };

  const handleClear = async () => {
    const res = await fetch("/api/admin/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clear: true }),
    });
    if (res.ok) {
      setStatusMsg("Active dashboard banner cleared.");
      load();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#181A1F] dark:text-white">
            Live Announcements &amp; Email Broadcast
          </h1>
          <p className="text-sm text-muted">
            Publish an instant notice banner inside every student&apos;s dashboard and optionally email all enrolled students via Resend.
          </p>
        </div>
        <Badge variant="violet">
          <Mail className="h-3.5 w-3.5" /> {enrolledCount} Active Enrolled Students
        </Badge>
      </div>

      {statusMsg && (
        <Card className="p-4 bg-emerald-500/10 border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {statusMsg}
        </Card>
      )}

      {/* Currently Active Banner Preview */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#181A1F] dark:text-white flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-violet-600" /> Active Student Dashboard Banner
          </h2>
          {activeBanner && (
            <Button variant="outline" size="sm" onClick={handleClear}>
              <Trash2 className="h-3.5 w-3.5" /> Hide Banner
            </Button>
          )}
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading current banner...</p>
        ) : activeBanner ? (
          <div className="rounded-2xl bg-gradient-to-r from-[#181A1F] via-[#1D2944] to-[#2563EB] p-5 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C9F269] text-[#181A1F] px-2.5 py-0.5 text-[10px] font-bold">
                <Sparkles className="h-3 w-3" /> LIVE NOTICE
              </span>
              <p className="font-bold text-base">{activeBanner.title}</p>
              <p className="text-xs text-white/80">{activeBanner.message}</p>
            </div>
            {activeBanner.ctaLabel && (
              <span className="rounded-full bg-white text-[#181A1F] px-4 py-1.5 text-xs font-bold">
                {activeBanner.ctaLabel} →
              </span>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">No active banner is showing right now.</p>
        )}
      </Card>

      {/* Publish New Announcement Form */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#181A1F] dark:text-white">
          Publish New Announcement
        </h2>
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Headline</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., New Union Budget 2026 Slide E-Book Uploaded!"
              className="w-full h-11 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-cream text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Message</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a concise update for your students..."
              className="w-full p-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-cream text-sm text-ink"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Button Text (Optional)</label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Open Course"
                className="w-full h-10 px-3 rounded-xl border border-black/15 dark:border-white/15 bg-cream text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Button Link</label>
              <input
                type="text"
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
                placeholder="/course"
                className="w-full h-10 px-3 rounded-xl border border-black/15 dark:border-white/15 bg-cream text-sm font-mono text-ink"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-2xl border border-violet-500/25 bg-violet-500/5 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmailBlast}
              onChange={(e) => setSendEmailBlast(e.target.checked)}
              className="h-4 w-4 accent-violet-600"
            />
            <div>
              <p className="text-xs font-bold text-[#181A1F] dark:text-white">
                Also email all {enrolledCount} enrolled students via Resend (noreply@instantka.com)
              </p>
              <p className="text-[11px] text-muted">
                Sends a branded InstantKA update email to every active course buyer immediately.
              </p>
            </div>
          </label>

          <Button type="submit" variant="primary" size="md" isLoading={saving}>
            <Send className="h-4 w-4" />
            {sendEmailBlast ? "Publish Banner & Send Email Blast" : "Publish Dashboard Banner"}
          </Button>
        </form>
      </Card>

      {/* #12 AUTOMATED DAY 2 & DAY 3 FREE TRIAL REMINDER EMAILS */}
      <Card className="p-6 space-y-4 border-amber-300/60 dark:border-amber-400/20">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <Timer className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#181A1F] dark:text-white">
              3-Day Free Trial Reminder Emails (Day 2 &amp; Day 3)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Automatically emails unpaid trial users on Day 2 (&ldquo;1 day left&rdquo;) and Day 3 (&ldquo;Trial ended&rdquo;). Each student is emailed at most once per stage.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={trialCoupon}
            onChange={(e) => setTrialCoupon(e.target.value.replace(/\s+/g, "").toUpperCase())}
            placeholder="Optional coupon code (e.g. SAVE50)"
            className="h-10 sm:w-64 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-cream text-xs font-mono font-bold text-ink uppercase"
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={sendingTrials}
            onClick={handleSendTrialReminders}
          >
            <Mail className="h-4 w-4" /> Send Trial Reminders Now
          </Button>
        </div>
      </Card>

      {/* Past Broadcasts */}
      {history.length > 0 && (
        <Card className="p-6 space-y-3">
          <h2 className="text-base font-bold text-[#181A1F] dark:text-white">Recent Broadcast History</h2>
          <div className="divide-y divide-black/[0.06] dark:divide-white/10">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#181A1F] dark:text-white truncate">{h.title}</p>
                  {h.message && <p className="text-muted truncate">{h.message}</p>}
                </div>
                <div className="text-right shrink-0">
                  {h.sentCount > 0 && <Badge variant="success">{h.sentCount} emailed</Badge>}
                  <p className="text-[11px] font-mono text-muted mt-0.5">
                    {new Date(h.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
