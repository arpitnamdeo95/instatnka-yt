"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";

const SESSION_KEY = "instantka_splash_shown_v1";

export function SplashIntro() {
  const pathname = usePathname();
  // Start visible only on initial load; immediately skip on ad-landing /try and /topics routes
  const [phase, setPhase] = useState<"hidden" | "enter" | "exit">("hidden");
  const isMicroGkRoute =
    pathname === "/" ||
    pathname?.startsWith("/try") ||
    pathname?.startsWith("/topics") ||
    pathname?.startsWith("/learn");

  useEffect(() => {
    if (isMicroGkRoute) return;
    const raf = requestAnimationFrame(() => {
      try {
        const reduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;

        if (sessionStorage.getItem(SESSION_KEY)) return;
        sessionStorage.setItem(SESSION_KEY, "1");
        setPhase("enter");
      } catch {
        // ignore storage errors
      }
    });

    const exitTimer = setTimeout(() => {
      setPhase((curr) => (curr === "enter" ? "exit" : curr));
    }, 1650);

    const doneTimer = setTimeout(() => {
      setPhase("hidden");
    }, 2150);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (isMicroGkRoute || phase === "hidden") return null;

  return (
    <div
      aria-label="InstantKA loading animation"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#090F24] via-[#141B5E] to-[#1D4ED8] transition-all duration-500 ease-out ${
        phase === "exit" ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Ambient 3D Studio Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#FFC815]/20 blur-[110px] animate-orb-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-[#38BDF8]/25 blur-[110px] animate-orb-reverse"
      />

      {/* Subtle Perspective Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Center 3D Brand Reveal */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <div className="relative animate-splash-logo">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-[#FFC815]/40 via-[#38BDF8]/40 to-[#C9F269]/40 blur-2xl opacity-80"
          />
          <div className="relative rounded-3xl bg-[#141B5E]/90 p-3 border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.45)] overflow-hidden">
            <BrandLogo variant="dark" className="h-14 sm:h-16 w-auto rounded-2xl" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full animate-shimmer-sweep bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          </div>
        </div>

        <div className="space-y-2 animate-splash-text">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-[#C9F269]">
            2026 Current Affairs • Crisp Mastery
          </span>
          <p className="text-sm sm:text-base text-white/80 font-medium">
            15–20 Min Video Lessons • Slide E-Books • Smart Revision
          </p>
        </div>

        {/* Sleek 2-Second Progress Beam */}
        <div className="w-52 sm:w-64 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#FFC815] via-[#C9F269] to-[#38BDF8] animate-splash-bar" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPhase("hidden")}
        className="absolute bottom-6 right-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold text-white/80 transition-colors cursor-pointer"
      >
        Skip →
      </button>
    </div>
  );
}
