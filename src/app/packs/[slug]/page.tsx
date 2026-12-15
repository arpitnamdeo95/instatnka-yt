"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";
import { MicroPackPlayer } from "@/components/packs/MicroPackPlayer";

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
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading && !pack) {
    return (
      <div className="min-h-screen bg-[#140E16] text-white flex items-center justify-center">
        <p className="text-sm text-white/70 animate-pulse">Loading micro-topic pack…</p>
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="min-h-screen bg-[#140E16] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-black">Micro-topic pack not found</h1>
        <p className="text-sm text-white/70">
          This pack may have been unpublished or moved by the admin.
        </p>
        <Link
          href="/packs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFC107] text-[#140E16] font-extrabold text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Browse All Packs
        </Link>
      </div>
    );
  }

  return <MicroPackPlayer pack={pack} allPacks={allPacks} />;
}

export default function MicroPackDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#140E16] text-white flex items-center justify-center">
          <p className="text-sm text-white/70 animate-pulse">Loading micro-topic pack…</p>
        </div>
      }
    >
      <MicroPackDetailInner />
    </Suspense>
  );
}
