"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Crown, Lock } from "lucide-react";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";
import { MicroPackPlayer } from "@/components/packs/MicroPackPlayer";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

function MicroPackDetailInner() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [pack, setPack] = useState<MicroTopicPack | null>(() => {
    return DEFAULT_MICRO_PACKS.find((p) => p.slug === slug) || null;
  });
  const [allPacks, setAllPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [courseMeta, setCourseMeta] = useState<{
    id?: string;
    title?: string;
    priceInr: number;
    originalPriceInr: number;
  }>({ priceInr: 499, originalPriceInr: 1499 });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/micro-packs").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/course/catalog").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([packsRes, catalogRes]) => {
        if (!active) return;
        const list: MicroTopicPack[] =
          Array.isArray(packsRes?.packs) && packsRes.packs.length > 0
            ? packsRes.packs
            : DEFAULT_MICRO_PACKS;
        setAllPacks(list);
        const found = list.find((p) => p.slug === slug) || null;
        setPack(found);
        if (catalogRes) {
          setHasPurchased(Boolean(catalogRes.hasPurchased));
          if (catalogRes.course) {
            setCourseMeta({
              id: catalogRes.course.id,
              title: catalogRes.course.title,
              priceInr: catalogRes.course.priceInr || 499,
              originalPriceInr: catalogRes.course.originalPriceInr || 1499,
            });
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading && !pack) {
    return (
      <StudentDockShell
        pageTitle="Loading Micro-Topic Pack"
        backHref="/packs"
        backLabel="All Packs"
      >
        <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-12 text-center">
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
        <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-12 text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white">
            Micro-topic pack not found
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            This pack may have been unpublished or moved by the admin.
          </p>
          <Link
            href="/packs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B5E] hover:bg-[#2563EB] text-white font-bold text-sm transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Browse All Packs
          </Link>
        </div>
      </StudentDockShell>
    );
  }

  const isLocked = !loading && !hasPurchased && !pack.isFreePreview;

  return (
    <StudentDockShell
      pageTitle={pack.title}
      pageSubtitle={pack.breadcrumb}
      backHref="/packs"
      backLabel="All Packs"
    >
      {isLocked ? (
        <div className="mx-auto max-w-xl rounded-[28px] bg-white dark:bg-[#121A2B] border border-amber-300/70 dark:border-amber-400/25 p-8 text-center space-y-5 shadow-sm">
          <span className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-[#141B5E] flex items-center justify-center shadow-md">
            <Lock className="h-7 w-7" />
          </span>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-0.5 text-xs font-extrabold">
              <Crown className="h-3.5 w-3.5" /> Premium Course Feature
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white">
              Unlock &ldquo;{pack.title}&rdquo;
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All Micro-Topic E-Books, Flashcards, Quizzes, and Weak &amp; Strong Areas Analysis are included in your InstantKA Premium Course.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#141B5E] hover:bg-[#2563EB] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Crown className="h-4 w-4 text-amber-300" />
              Buy Premium — ₹{courseMeta.priceInr}
            </button>
            <Link
              href="/packs"
              className="w-full sm:w-auto h-11 px-5 rounded-xl bg-slate-100 dark:bg-white/10 text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to All Packs
            </Link>
          </div>
          <CheckoutModal
            open={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            priceInr={courseMeta.priceInr}
            originalPriceInr={courseMeta.originalPriceInr}
            courseId={courseMeta.id}
            courseTitle={courseMeta.title}
          />
        </div>
      ) : (
        <MicroPackPlayer pack={pack} allPacks={allPacks} />
      )}
    </StudentDockShell>
  );
}

export default function MicroPackDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] flex items-center justify-center p-6">
          <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] px-10 py-8 text-center shadow-xs">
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
