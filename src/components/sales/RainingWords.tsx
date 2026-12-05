"use client";

import React, { useEffect, useState } from "react";

const KEYWORDS = [
  "Union Budget",
  "ISRO Gaganyaan",
  "Padma Awards",
  "G20 Summit",
  "RBI Repo Rate",
  "Article 324",
  "UNESCO Heritage",
  "National Parks",
  "GI Tags 2026",
  "Defence Exercise",
  "Sports Honours",
  "PM Schemes",
];

/**
 * Multi-layered dynamic background:
 * - Animated floating ambient orbs (Royal Navy, Gold, Teal)
 * - Softly falling & swaying Current Affairs keyword pills
 * Automatically disables on weak devices (<= 2 cores) or reduced motion.
 */
export function RainingWords() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (typeof window === "undefined") return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const cores = navigator.hardwareConcurrency || 4;
      if (!reducedMotion && cores > 2) {
        setEnabled(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle radial dot mesh */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(245, 176, 65, 0.45) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Dynamic glowing orbs */}
      <div
        className={`absolute -top-24 -left-16 h-80 w-80 rounded-full bg-peacock/25 blur-3xl ${
          enabled ? "animate-orb-slow" : ""
        }`}
      />
      <div
        className={`absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-gold/20 blur-3xl ${
          enabled ? "animate-orb-reverse" : ""
        }`}
      />
      <div
        className={`absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-terracotta/20 blur-3xl ${
          enabled ? "animate-orb-slow" : ""
        }`}
      />

      {/* Falling keyword pills */}
      {enabled &&
        KEYWORDS.map((word, idx) => {
          const left = `${(idx * 8.1 + 4) % 90}%`;
          const duration = `${10 + (idx % 5) * 2.2}s`;
          const delay = `${(idx % 6) * -1.9}s`;
          return (
            <span
              key={word}
              style={{
                left,
                animation: `rainFallSway ${duration} linear ${delay} infinite`,
              }}
              className="absolute top-0 rounded-full border border-white/15 bg-white/10 backdrop-blur-xs px-3 py-1 font-mono text-[11px] font-semibold text-gold/85 shadow-sm"
            >
              {word}
            </span>
          );
        })}
    </div>
  );
}
