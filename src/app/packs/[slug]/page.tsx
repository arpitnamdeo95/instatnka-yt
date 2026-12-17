"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";
import { MicroPackPlayer } from "@/components/packs/MicroPackPlayer";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

function MicroPackDetailInner() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [pack, setPack] = useState<MicroTopicPack | null>(() => {
    return DEFAULT_MICRO_PACKS.find((p) => p.slug === slug) || null;
  });
  const [allPacks, setAllPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/micro-packs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const list: MicroTopicPack[] =
          Array.isArray(d?.packs) && d.packs.length > 0 ? d.packs : DEFAULT_MICRO_PACKS;
        setAllPacks(list);
        const found = list.find((p) => p.slug === slug) || null;
        setPack(found);
      })
      .catch(() => {
        // Offline fallback: load last cached copy of this pack from localStorage
        try {
          const cached = localStorage.getItem(`microgk_offline_pack_${slug}`);
          if (active && cached) {
            setPack(JSON.parse(cached) as MicroTopicPack);
          }
        } catch {
          // ignore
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
