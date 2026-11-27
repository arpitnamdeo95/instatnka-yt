"use client";

import React from "react";

/**
 * Lightweight 2D SVG/CSS animated train fallback for low-end devices,
 * Save-Data mode, slow networks, reduced motion, or no-WebGL browsers.
 */
export function Fallback2DHero() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#0A1128] via-[#131C42] to-[#0A1128] pointer-events-none"
    >
      {/* Subtle glowing radial orb */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[380px] w-[380px] rounded-full bg-[#6366F1]/20 blur-[100px]" />
      <div className="absolute bottom-20 right-10 h-[260px] w-[260px] rounded-full bg-[#14B8A6]/15 blur-[90px]" />

      {/* Animated SVG Express Train */}
      <div className="absolute bottom-24 left-0 right-0 flex flex-col items-center">
        <div className="w-full max-w-3xl px-4 animate-train-glide">
          <svg
            viewBox="0 0 600 120"
            className="w-full h-auto drop-shadow-[0_10px_25px_rgba(20,184,166,0.25)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Coach 2 */}
            <rect x="20" y="34" width="160" height="52" rx="8" fill="#E2E8F0" />
            <rect x="20" y="62" width="160" height="10" fill="#14B8A6" />
            <rect x="35" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="72" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="109" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="146" y="42" width="22" height="14" rx="3" fill="#1E293B" />
            <circle cx="50" cy="92" r="7" fill="#475569" />
            <circle cx="150" cy="92" r="7" fill="#475569" />

            {/* Coach 1 */}
            <rect x="190" y="34" width="160" height="52" rx="8" fill="#F1F5F9" />
            <rect x="190" y="62" width="160" height="10" fill="#6366F1" />
            <rect x="205" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="242" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="279" y="42" width="26" height="14" rx="3" fill="#1E293B" />
            <rect x="316" y="42" width="22" height="14" rx="3" fill="#1E293B" />
            <circle cx="220" cy="92" r="7" fill="#475569" />
            <circle cx="320" cy="92" r="7" fill="#475569" />

            {/* Aerodynamic Locomotive */}
            <path
              d="M362 34 H495 C525 34 555 55 568 78 C570 83 565 86 558 86 H362 V34 Z"
              fill="#FFFFFF"
            />
            <path d="M362 62 H555 L562 72 H362 V62 Z" fill="#14B8A6" />
            <path d="M495 38 L538 56 H495 V38 Z" fill="#0F172A" />
            <rect x="382" y="42" width="32" height="14" rx="3" fill="#1E293B" />
            <rect x="425" y="42" width="32" height="14" rx="3" fill="#1E293B" />
            {/* Headlight */}
            <circle cx="556" cy="77" r="5" fill="#FACC15" />
            <circle cx="395" cy="92" r="8" fill="#334155" />
            <circle cx="505" cy="92" r="8" fill="#334155" />
          </svg>
        </div>
        {/* Scrolling Track Line */}
        <div className="w-full h-1.5 animate-track-scroll opacity-70" />
      </div>
    </div>
  );
}
