"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Lock } from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import type { MicroGkModule, MicroGkQuestion } from "@/lib/microgk-seed";
import { MicroGkPlayer } from "@/components/microgk/MicroGkPlayer";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";

function LearnModuleInner() {
  const params = useParams<{ moduleSlug: string }>();
  const slug = typeof params?.moduleSlug === "string" ? params.moduleSlug : "";

  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [mod, setMod] = useState<MicroGkModule | null>(null);
  const [questions, setQuestions] = useState<MicroGkQuestion[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const loadModule = () => {
    setLoading(true);
    fetch(`/api/microgk/modules/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        const d = await r.json();
        if (r.status === 403 || d.locked) {
          setLocked(true);
          setMod(d.module || null);
          setQuestions([]);
        } else if (r.ok) {
          setLocked(false);
          setMod(d.module || null);
          setQuestions(Array.isArray(d.questions) ? d.questions : []);
        } else {
          setMod(null);
        }
      })
      .catch(() => setMod(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (slug) loadModule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6">
        <p className="text-base">Loading module…</p>
      </div>
    );
  }

  if (locked) {
    return (
      <div
        className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6"
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <div className="w-full max-w-[440px] rounded-3xl bg-[#ECE4D0] p-6 text-center space-y-4">
          <span className="mx-auto h-12 w-12 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center">
            <Lock className="h-5 w-5" />
          </span>
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            {mod?.title || "Full Access Module"}
          </h1>
          <p className="text-base text-[#14382C]/75">
            Unlock Full Access for ₹{microgkConfig.pricing.fullAccessInr}/year to open this module.
          </p>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="w-full min-h-[52px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold cursor-pointer"
          >
            Unlock Full Access — ₹{microgkConfig.pricing.fullAccessInr}/year
          </button>
          <Link
            href="/topics"
            className="block text-sm font-medium text-[#14382C]/75 underline underline-offset-4"
          >
            Back to topics
          </Link>
          <MicroGkCheckoutSheet
            open={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            onUnlocked={loadModule}
          />
        </div>
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6">
        <div className="w-full max-w-[440px] rounded-3xl bg-[#ECE4D0] p-6 text-center space-y-4">
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Module not found
          </h1>
          <Link
            href="/topics"
            className="inline-flex min-h-[48px] px-6 rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold items-center justify-center"
          >
            Back to topics
          </Link>
        </div>
      </div>
    );
  }

  return <MicroGkPlayer module={mod} questions={questions} />;
}

export default function LearnModulePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6">
          <p className="text-base">Loading module…</p>
        </div>
      }
    >
      <LearnModuleInner />
    </Suspense>
  );
}
