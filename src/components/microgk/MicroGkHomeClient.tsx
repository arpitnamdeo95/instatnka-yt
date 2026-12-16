"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Check, Lock, Sparkles } from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import { SEED_MODULES, type MicroGkModule } from "@/lib/microgk-seed";
import { MicroGkCheckoutSheet } from "@/components/microgk/MicroGkCheckoutSheet";

function KeralaArchIllustration() {
  return (
    <svg
      viewBox="0 0 280 280"
      className="w-56 sm:w-64 h-auto mx-auto"
      role="img"
      aria-label="microGK Current Affairs 2026 Kerala backwaters sunrise"
    >
      <defs>
        <clipPath id="mgk-arch-clip">
          <path d="M 46 250 V 126 A 94 94 0 0 1 234 126 V 250 Z" />
        </clipPath>
      </defs>

      {/* Outer gold accent dot */}
      <circle cx="236" cy="46" r="11" fill="#E6A63A" />

      {/* Deep green arch frame */}
      <path
        d="M 32 260 V 126 A 108 108 0 0 1 248 126 V 260 Z"
        fill="#14382C"
      />

      {/* Inside the arch */}
      <g clipPath="url(#mgk-arch-clip)">
        {/* Warm orange sky */}
        <rect x="40" y="20" width="200" height="235" fill="#CC703E" />

        {/* Subtle sunburst rays */}
        {Array.from({ length: 13 }).map((_, i) => {
          const angle = -90 + (i - 6) * 14;
          const rad = (angle * Math.PI) / 180;
          const x2 = 140 + Math.cos(rad) * 145;
          const y2 = 145 + Math.sin(rad) * 145;
          return (
            <line
              key={i}
              x1="140"
              y1="145"
              x2={x2}
              y2={y2}
              stroke="#E6A63A"
              strokeOpacity="0.25"
              strokeWidth="4"
            />
          );
        })}

        {/* Gold sun */}
        <circle cx="140" cy="146" r="44" fill="#E6A63A" />
        <text
          x="140"
          y="157"
          textAnchor="middle"
          fill="#14382C"
          fontSize="30"
          fontWeight="700"
          fontFamily="Georgia, serif"
        >
          2026
        </text>

        {/* Sage backwater waves */}
        <path
          d="M 40 198 Q 92 178 148 198 T 242 194 V 256 H 40 Z"
          fill="#A9C4AA"
        />
        <path
          d="M 52 214 Q 100 206 146 215 T 230 212"
          fill="none"
          stroke="#F6F0E3"
          strokeOpacity="0.7"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Deep green shoreline */}
        <path
          d="M 118 256 Q 178 202 240 212 V 256 Z"
          fill="#2D5A44"
        />

        {/* Palm tree silhouette */}
        <path
          d="M 206 218 Q 212 184 222 162"
          fill="none"
          stroke="#14382C"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M 222 162 Q 204 154 192 162" fill="none" stroke="#14382C" strokeWidth="4" strokeLinecap="round" />
        <path d="M 222 162 Q 206 168 196 178" fill="none" stroke="#14382C" strokeWidth="4" strokeLinecap="round" />
        <path d="M 222 162 Q 232 146 242 150" fill="none" stroke="#14382C" strokeWidth="4" strokeLinecap="round" />
        <path d="M 222 162 Q 236 160 246 170" fill="none" stroke="#14382C" strokeWidth="4" strokeLinecap="round" />

        {/* Kerala kettuvallam boat */}
        <path d="M 64 228 H 116 L 108 238 H 72 Z" fill="#14382C" />
        <path d="M 78 228 Q 90 216 102 228 Z" fill="#F6F0E3" />
      </g>

      {/* Left terracotta diamond accent */}
      <rect
        x="34"
        y="140"
        width="11"
        height="11"
        transform="rotate(45 39.5 145.5)"
        fill="#CC703E"
      />
    </svg>
  );
}

export function MicroGkHomeClient() {
  const [modules, setModules] = useState<MicroGkModule[]>(SEED_MODULES);
  const [hasTop500Questions, setHasTop500Questions] = useState(false);
  const [hasFullAccess, setHasFullAccess] = useState(false);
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
    refreshAccess();
  }, []);

  return (
    <div
      className="min-h-screen bg-[#F6F0E3] text-[#14382C]"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      {/* Top Calm Navigation */}
      <header className="sticky top-0 z-30 bg-[#F6F0E3]/95 backdrop-blur-md border-b border-[#14382C]/10">
        <div className="mx-auto max-w-4xl px-5 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            <span className="text-[#14382C]">{microgkConfig.brandPrefix}</span>
            <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/topics"
              className="min-h-[40px] px-3.5 rounded-xl text-sm font-semibold text-[#14382C] hover:bg-[#ECE4D0] inline-flex items-center transition-colors"
            >
              Topics
            </Link>
            {hasFullAccess ? (
              <span className="min-h-[40px] px-3.5 rounded-xl bg-[#A9C4AA]/40 text-[#14382C] text-xs font-bold inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" /> Full Access
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="min-h-[40px] px-4 rounded-xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-sm font-semibold transition-colors cursor-pointer"
              >
                Unlock ₹{microgkConfig.pricing.fullAccessInr}/yr
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-12 space-y-12">
        {/* HERO — Styled Faithfully to Page 1 of the PDF */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex justify-center">
            <KeralaArchIllustration />
          </div>

          <div className="md:col-span-7 space-y-5 text-left">
            <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#A54B22]">
              {microgkConfig.tagline} · KERALA PSC
            </p>
            <h1
              className="text-4xl sm:text-5xl font-bold text-[#14382C] leading-[1.12]"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              Question first, then facts that stick.
            </h1>
            <p className="text-base sm:text-lg text-[#14382C]/80 leading-relaxed">
              Answer a question, read the key facts and &ldquo;Don&apos;t confuse&rdquo; note,
              then lock it in with a no-options recall check. Built for mobile.
            </p>

            {/* Primary Guest Mode CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href={`/try/${microgkConfig.defaultModuleSlug}`}
                className="min-h-[52px] px-6 rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                Start Free Guest Mode <ArrowRight className="h-4 w-4 text-[#E6A63A]" />
              </Link>
              <Link
                href="/topics"
                className="min-h-[52px] px-6 rounded-2xl bg-[#ECE4D0] hover:bg-[#E4DAC2] border border-[#14382C]/15 text-[#14382C] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                Explore All Topics
              </Link>
            </div>

            <p className="text-sm text-[#14382C]/70">
              Free sample. No login. Explore in guest mode first — unlock all modules for{" "}
              <strong className="text-[#14382C]">₹{microgkConfig.pricing.fullAccessInr}/year</strong>{" "}
              only when you are ready.
            </p>
          </div>
        </section>

        {/* HOW IT WORKS (4 Calm Editorial Cards) */}
        <section className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#A54B22]">
              HOW IT WORKS
            </p>
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#14382C]"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              A calm, modern study flow
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: "01",
                title: "Tap to answer",
                desc: "4 crisp options with instant right or wrong feedback.",
                icon: BookOpen,
              },
              {
                num: "02",
                title: "Facts & traps",
                desc: "Up to 3 related facts plus a Don't confuse callout.",
                icon: Sparkles,
              },
              {
                num: "03",
                title: "Recall check",
                desc: "Answer without options so the fact truly sticks.",
                icon: Check,
              },
              {
                num: "04",
                title: "3 & 7 day revision",
                desc: "Due questions appear at the top when you return.",
                icon: Calendar,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/10 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm font-bold text-[#A54B22]"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {item.num}
                    </span>
                    <Icon className="h-4 w-4 text-[#14382C]/70" />
                  </div>
                  <h3
                    className="text-lg font-bold text-[#14382C]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#14382C]/75 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* EXPLORE MODULES — Guest Mode Open + Locked Paid Modules */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#A54B22]">
                MODULES
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#14382C]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Try free as a guest, unlock the rest anytime
              </h2>
            </div>
            <Link
              href="/topics"
              className="text-sm font-semibold text-[#A54B22] hover:underline inline-flex items-center gap-1"
            >
              Full topic list <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {modules.map((mod) => {
              const unlocked = mod.isFreeSample || hasFullAccess;
              if (unlocked) {
                return (
                  <Link
                    key={mod.id}
                    href={mod.isFreeSample ? `/try/${mod.slug}` : `/learn/${mod.slug}`}
                    className="rounded-2xl bg-[#ECE4D0] border border-[#14382C]/15 hover:border-[#14382C]/40 p-5 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#A54B22]">
                        {mod.isFreeSample ? "Free Guest Sample" : "Unlocked"}
                      </span>
                      <h3
                        className="text-lg font-bold text-[#14382C]"
                        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                      >
                        {mod.title}
                      </h3>
                      <p className="text-sm text-[#14382C]/75">{mod.subtitle}</p>
                    </div>
                    <span className="h-10 w-10 rounded-full bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                );
              }

              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="text-left rounded-2xl bg-white/60 border border-[#14382C]/10 hover:border-[#A54B22]/40 p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#14382C]/55">
                      {mod.periodLabel} · Locked
                    </span>
                    <h3
                      className="text-lg font-bold text-[#14382C]"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {mod.title}
                    </h3>
                    <p className="text-sm text-[#14382C]/65">
                      Unlock with Full Access (₹{microgkConfig.pricing.fullAccessInr}/year)
                    </p>
                  </div>
                  <span className="h-10 w-10 rounded-full bg-[#ECE4D0] text-[#14382C]/75 flex items-center justify-center shrink-0">
                    <Lock className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SIMPLE PRICING CARD */}
        {!hasFullAccess && (
          <section className="rounded-[28px] bg-[#14382C] text-[#F6F0E3] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E6A63A]">
                SIMPLE ANNUAL ACCESS
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold leading-snug"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Unlock every module for ₹{microgkConfig.pricing.fullAccessInr}/year
              </h2>
              <p className="text-base text-[#F6F0E3]/80">
                Try the free guest sample first. Pay once via UPI to unlock all published modules,
                recall checks, and spaced revision.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="min-h-[52px] px-6 rounded-2xl bg-[#E6A63A] hover:bg-[#d8982e] text-[#14382C] text-base font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              Unlock for ₹{microgkConfig.pricing.fullAccessInr}/year
            </button>
          </section>
        )}
      </main>

      {/* Calm Editorial Footer */}
      <footer className="border-t border-[#14382C]/10 mt-8">
        <div className="mx-auto max-w-4xl px-5 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[#14382C]/70">
          <span
            className="text-base font-bold"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            <span className="text-[#14382C]">{microgkConfig.brandPrefix}</span>
            <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/topics" className="hover:underline">
              Topics
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
            <Link href="/refund" className="hover:underline">
              Refund
            </Link>
            <Link href="/contact" className="hover:underline">
              Contact
            </Link>
          </div>
        </div>
      </footer>

      <MicroGkCheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        hasTop500Questions={hasTop500Questions}
        onUnlocked={refreshAccess}
      />
    </div>
  );
}
