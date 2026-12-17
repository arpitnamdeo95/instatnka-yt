"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, Lock } from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import {
  SEED_MODULES,
  SEED_QUESTIONS,
  type MicroGkModule,
} from "@/lib/microgk-seed";
import {
  getDueRevisionQuestionIds,
  getOrCreateGuestState,
  type GuestState,
} from "@/lib/microgk-guest";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";

interface MicroGkTopicsViewProps {
  modules?: MicroGkModule[];
  onRestartFreeModule?: () => void;
}

export function MicroGkTopicsView({
  modules: initialModules = SEED_MODULES,
  onRestartFreeModule,
}: MicroGkTopicsViewProps) {
  const [modules, setModules] = useState<MicroGkModule[]>(initialModules);
  const [hasTop500Questions, setHasTop500Questions] = useState(false);
  const [hasFullAccess, setHasFullAccess] = useState(false);
  const [guestState, setGuestState] = useState<GuestState | null>(null);
  const [serverDueIds, setServerDueIds] = useState<string[]>([]);
  const [livePriceInr, setLivePriceInr] = useState<number>(microgkConfig.pricing.fullAccessInr);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const refreshAccess = () => {
    fetch("/api/microgk/access")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setHasFullAccess(Boolean(d.hasFullAccess));
      })
      .catch(() => {});
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const state = getOrCreateGuestState();
      setGuestState(state);

      fetch(`/api/microgk/revision/due?anonId=${encodeURIComponent(state.anonId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.dueQuestionIds)) setServerDueIds(d.dueQuestionIds);
        })
        .catch(() => {});

      fetch("/api/microgk/modules")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.modules) && d.modules.length > 0) {
            setModules(d.modules);
          }
          if (typeof d?.hasTop500Questions === "boolean") {
            setHasTop500Questions(d.hasTop500Questions);
          }
        })
        .catch(() => {});

      fetch("/api/course/catalog", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (typeof d?.course?.priceInr === "number" && d.course.priceInr >= 1) {
            setLivePriceInr(d.course.priceInr);
          }
        })
        .catch(() => {});

      refreshAccess();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const localDueIds = guestState ? getDueRevisionQuestionIds(guestState) : [];
  const dueIds = Array.from(new Set([...localDueIds, ...serverDueIds]));
  const dueQuestions = SEED_QUESTIONS.filter((q) => dueIds.includes(q.id));

  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] pb-28"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <div className="mx-auto w-full max-w-[440px]">
        <header className="rounded-b-[28px] bg-[#14382C] text-[#F6F0E3] px-5 pt-6 pb-7 space-y-2">
          <div className="flex items-center justify-between">
            <span
              className="text-lg font-bold tracking-tight"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              <span>{microgkConfig.brandPrefix}</span>
              <span className="text-[#E6A63A]">{microgkConfig.brandAccent}</span>
            </span>
            <span className="text-xs font-medium tracking-widest uppercase text-[#A9C4AA]">
              {hasFullAccess ? "Full Access Active" : microgkConfig.tagline}
            </span>
          </div>
          <h1
            className="text-3xl font-bold leading-tight pt-1"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Topics
          </h1>
          <p className="text-base text-[#F6F0E3]/80">
            {hasFullAccess
              ? "All published modules are unlocked on this browser."
              : "Progress is saved on this browser only."}
          </p>
        </header>

        <div className="px-5 pt-6 space-y-5">
          {dueQuestions.length > 0 && (
            <section className="rounded-2xl bg-[#E6A63A]/20 border border-[#E6A63A]/50 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#A54B22]">
                <CalendarClock className="h-4 w-4 shrink-0" />
                <span>Due for revision today ({dueQuestions.length})</span>
              </div>
              <p className="text-base text-[#14382C]">
                Revise your saved questions to lock them into long-term memory.
              </p>
              <Link
                href={`/try/${microgkConfig.defaultModuleSlug}`}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold w-full"
              >
                Start revision <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}

          <div className="space-y-3">
            {modules.map((mod) => {
              const isCompleted = guestState?.completedModules.includes(mod.slug);
              const isUnlocked = mod.isFreeSample || hasFullAccess;

              if (isUnlocked) {
                const href = mod.isFreeSample ? `/try/${mod.slug}` : `/learn/${mod.slug}`;
                const content = (
                  <div className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/15 p-4 flex items-center justify-between gap-3 min-h-[76px]">
                    <div className="space-y-1 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A54B22]">
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#14382C]" /> Completed
                          </>
                        ) : mod.isFreeSample ? (
                          "Free sample · Open"
                        ) : (
                          "Unlocked"
                        )}
                      </span>
                      <h2
                        className="text-lg font-bold text-[#14382C] leading-snug"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {mod.title}
                      </h2>
                      <p className="text-sm text-[#14382C]/75">{mod.subtitle}</p>
                    </div>
                    <span className="h-10 w-10 rounded-full bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                );

                if (mod.isFreeSample && onRestartFreeModule) {
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={onRestartFreeModule}
                      className="w-full text-left cursor-pointer"
                    >
                      {content}
                    </button>
                  );
                }

                return (
                  <Link key={mod.id} href={href} className="block">
                    {content}
                  </Link>
                );
              }

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full text-left rounded-2xl bg-white/60 border border-[#14382C]/10 p-4 flex items-center justify-between gap-3 min-h-[76px] hover:border-[#A54B22]/40 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#14382C]/55">
                      {mod.periodLabel}
                    </span>
                    <h2
                      className="text-lg font-bold text-[#14382C] leading-snug"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {mod.title}
                    </h2>
                    <p className="text-sm text-[#14382C]/65">{mod.subtitle}</p>
                  </div>
                  <span className="h-10 w-10 rounded-full bg-[#ECE4D0] text-[#14382C]/75 flex items-center justify-center shrink-0">
                    <Lock className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legal Footer Links */}
          <footer className="pt-4 pb-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#14382C]/65">
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
            <Link href="/refund" className="hover:underline">
              Refund Policy
            </Link>
            <Link href="/contact" className="hover:underline">
              Contact
            </Link>
          </footer>
        </div>
      </div>

      {!hasFullAccess && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-md border-t border-[#14382C]/10 px-4 py-3">
          <div className="mx-auto max-w-[440px]">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              Unlock Full Access for ₹{livePriceInr}/year
            </button>
          </div>
        </div>
      )}

      <MicroGkCheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        hasTop500Questions={hasTop500Questions}
        priceInr={livePriceInr}
        onUnlocked={refreshAccess}
      />
    </div>
  );
}
