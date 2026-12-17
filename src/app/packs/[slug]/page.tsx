"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Crown, Lock } from "lucide-react";
import type { MicroTopicPack } from "@/lib/micro-packs";
import { MicroPackPlayer } from "@/components/packs/MicroPackPlayer";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";
import { microgkConfig } from "@/config/microgk";

type ApiPack = MicroTopicPack & {
  locked?: boolean;
  slidesCount?: number;
  flashcardsCount?: number;
  quizCount?: number;
};

function MicroPackDetailInner() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [pack, setPack] = useState<ApiPack | null>(null);
  const [allPacks, setAllPacks] = useState<ApiPack[]>([]);
  const [locked, setLocked] = useState(false);
  const [priceInr, setPriceInr] = useState<number>(microgkConfig.pricing.fullAccessInr);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPack = useCallback(async () => {
    setLoading(true);
    try {
      const [detailRes, listRes] = await Promise.all([
        fetch(`/api/micro-packs?slug=${encodeURIComponent(slug)}`, { cache: "no-store" }),
        fetch("/api/micro-packs", { cache: "no-store" }),
      ]);

      if (detailRes.ok) {
        const d = await detailRes.json();
        setPack(d.pack || null);
        setLocked(Boolean(d.locked));
        if (typeof d.priceInr === "number" && d.priceInr >= 1) {
          setPriceInr(d.priceInr);
        }
      } else {
        setPack(null);
      }

      if (listRes.ok) {
        const ld = await listRes.json();
        if (Array.isArray(ld.packs)) setAllPacks(ld.packs);
      }
    } catch {
      // Offline fallback: only load previously opened (unlocked) pack from localStorage
      try {
        const cached = localStorage.getItem(`microgk_offline_pack_${slug}`);
        if (cached) {
          setPack(JSON.parse(cached) as ApiPack);
          setLocked(false);
        }
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadPack();
  }, [loadPack]);

  if (loading && !pack) {
    return (
      <StudentDockShell
        pageTitle="Loading Micro-Topic Pack"
        backHref="/packs"
        backLabel="All Packs"
      >
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">
            Loading micro-topic pack…
          </p>
        </div>
      </StudentDockShell>
    );
  }

  if (!pack) {
    return (
      <StudentDockShell
        pageTitle="Pack Not Found"
        backHref="/packs"
        backLabel="All Packs"
      >
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-12 text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#14382C] dark:text-white">
            Micro-topic pack not found
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            This pack may have been unpublished or moved by the admin.
          </p>
          <Link
            href="/packs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#14382C] hover:bg-[#A54B22] text-white font-bold text-sm transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Browse All Packs
          </Link>
        </div>
      </StudentDockShell>
    );
  }

  if (locked) {
    return (
      <StudentDockShell
        pageTitle={pack.title}
        pageSubtitle="Premium Micro-Topic Pack"
        backHref="/packs"
        backLabel="All Packs"
      >
        <div className="mx-auto max-w-lg rounded-[28px] bg-white dark:bg-[#142620] border border-[#14382C]/15 p-7 sm:p-9 text-center space-y-5 shadow-sm">
          <span className="mx-auto h-14 w-14 rounded-2xl bg-[#14382C] text-[#E6A63A] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </span>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#14382C] text-[#E6A63A] px-3 py-1 text-[11px] font-black uppercase tracking-wider">
              <Crown className="h-3.5 w-3.5 fill-current" /> Premium Pack
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#14382C] dark:text-white">
              {pack.title}
            </h1>
            <p className="text-sm text-[#14382C]/75 dark:text-slate-300 leading-relaxed">
              Your first 2 Micro-Topic Packs are free to try. Unlock all remaining 9:16 Micro-Packs,
              Flashcards, Mock Tests, and full course access for{" "}
              <strong className="text-[#A54B22]">₹{priceInr}/year</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-2xl bg-[#14382C] hover:bg-[#A54B22] text-[#F6F0E3] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Crown className="h-4 w-4 text-[#E6A63A] fill-current" />
              Unlock Full Access — ₹{priceInr}/year
            </button>
            <Link
              href="/packs"
              className="w-full sm:w-auto min-h-[48px] px-5 rounded-2xl bg-[#ECE4D0] text-[#14382C] font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Free Packs
            </Link>
          </div>
        </div>

        <MicroGkCheckoutSheet
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          priceInr={priceInr}
          onUnlocked={() => {
            setCheckoutOpen(false);
            void loadPack();
          }}
        />
      </StudentDockShell>
    );
  }

  return (
    <StudentDockShell
      pageTitle={pack.title}
      pageSubtitle={pack.breadcrumb}
      backHref="/packs"
      backLabel="All Packs"
    >
      <MicroPackPlayer pack={pack} allPacks={allPacks} />
    </StudentDockShell>
  );
}

export default function MicroPackDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F0E3] dark:bg-[#0E1C17] flex items-center justify-center p-6">
          <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] px-10 py-8 text-center shadow-xs">
            <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">
              Loading micro-topic pack…
            </p>
          </div>
        </div>
      }
    >
      <MicroPackDetailInner />
    </Suspense>
  );
}
