"use client";

import React, { useState } from "react";
import { Crown, Share2, Copy, Check, Printer, Trophy, BookOpen, FileText, Bookmark } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";

interface WeeklyReportCardProps {
  studentName: string;
  hasPurchased: boolean;
  completedCount: number;
  totalParts: number;
  progressPct: number;
  savedNotesCount: number;
  watchLaterCount: number;
  referralCode: string;
}

export function WeeklyReportCard({
  studentName,
  hasPurchased,
  completedCount,
  totalParts,
  progressPct,
  savedNotesCount,
  watchLaterCount,
  referralCode,
}: WeeklyReportCardProps) {
  const [copied, setCopied] = useState(false);

  const shareText = `📊 My InstantKA 2026 Current Affairs Report Card:\n✅ ${completedCount}/${totalParts} Lessons Completed (${progressPct}% Mastery)\n📝 ${savedNotesCount} Private Revision Notes Saved\n🔥 Preparing with crisp 15-min video sprints + mobile Slide E-Books!\nJoin me on InstantKA: ${brandConfig.domain}/?ref=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Tilt3DCard
      maxTilt={4}
      className="rounded-[30px] bg-gradient-to-br from-[#0E1C17] via-[#14382C] to-[#A54B22] text-white p-6 sm:p-8 shadow-[0_24px_60px_-16px_rgba(20, 56, 44,0.48)] border border-white/15 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
              hasPurchased
                ? "bg-gradient-to-r from-amber-300 to-yellow-400 text-[#14382C]"
                : "bg-[#E6A63A] text-[#14382C]"
            }`}
          >
            {hasPurchased ? (
              <>
                <Crown className="h-3.5 w-3.5 fill-current" /> PREMIUM SCHOLAR REPORT
              </>
            ) : (
              <>WEEKLY PROGRESS REPORT CARD</>
            )}
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold mt-2">
            {studentName}&apos;s 2026 Study Snapshot
          </h3>
          <p className="text-xs text-white/75 mt-0.5">
            InstantKA • 2026 Current Affairs Year-End Course
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-center">
          <p className="font-mono text-2xl font-extrabold text-[#E6A63A] leading-none">
            {progressPct}%
          </p>
          <p className="text-[10px] uppercase tracking-wider text-white/75 mt-1">
            Overall Mastery
          </p>
        </div>
      </div>

      {/* 4 Crisp Report Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3.5 space-y-1">
          <Trophy className="h-4 w-4 text-[#E6A63A]" />
          <p className="font-mono text-xl font-bold">
            {completedCount}/{totalParts}
          </p>
          <p className="text-[11px] text-white/75">Lessons Done</p>
        </div>
        <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3.5 space-y-1">
          <FileText className="h-4 w-4 text-sky-300" />
          <p className="font-mono text-xl font-bold">{savedNotesCount}</p>
          <p className="text-[11px] text-white/75">Notes Saved</p>
        </div>
        <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3.5 space-y-1">
          <Bookmark className="h-4 w-4 text-amber-300" />
          <p className="font-mono text-xl font-bold">{watchLaterCount}</p>
          <p className="text-[11px] text-white/75">Watch Later</p>
        </div>
        <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-3.5 space-y-1">
          <BookOpen className="h-4 w-4 text-emerald-300" />
          <p className="font-mono text-xl font-bold">
            {progressPct >= 80 ? "Top 10%" : progressPct >= 40 ? "Rising" : "Active"}
          </p>
          <p className="text-[11px] text-white/75">Study Tier</p>
        </div>
      </div>

      {/* Share & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
        <p className="text-xs text-white/70">
          Share your progress on WhatsApp Status or save a copy for your study tracker.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E6A63A] text-[#14382C] px-4 py-2 text-xs font-extrabold hover:bg-white transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" /> Share on WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#E6A63A]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Summary"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>
      </div>
    </Tilt3DCard>
  );
}
