"use client";

import React from "react";
import type { MicroGkVisualKind } from "@/lib/microgk-seed";

interface MicroGkVisualProps {
  visualKind?: MicroGkVisualKind;
  imageUrl?: string;
  caption?: string;
}

export function MicroGkVisual({ visualKind, imageUrl, caption }: MicroGkVisualProps) {
  if (!visualKind && !imageUrl) return null;

  return (
    <figure className="rounded-2xl bg-[#ECE4D0] px-4 py-5 flex flex-col items-center justify-center gap-3">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={caption || "Question illustration"}
          className="max-h-44 w-auto rounded-xl object-contain"
          loading="lazy"
        />
      ) : visualKind === "microbe" ? (
        <svg
          viewBox="0 0 220 180"
          className="h-40 w-auto"
          role="img"
          aria-label="Rod-shaped bacteria illustration"
        >
          <circle cx="110" cy="90" r="76" fill="#F6F0E3" stroke="#C5B58B" strokeWidth="5" />
          <circle
            cx="110"
            cy="90"
            r="64"
            fill="none"
            stroke="#C5B58B"
            strokeWidth="2"
            strokeDasharray="4 6"
          />
          {/* Green rod */}
          <path
            d="M 54 78 Q 48 64 56 54"
            fill="none"
            stroke="#5C7A67"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="56"
            y="68"
            width="54"
            height="22"
            rx="11"
            transform="rotate(-14 83 79)"
            fill="#4F735B"
          />
          <circle cx="72" cy="80" r="3.5" fill="#A9C4AA" />

          {/* Orange rod */}
          <rect
            x="108"
            y="58"
            width="42"
            height="20"
            rx="10"
            transform="rotate(32 129 68)"
            fill="#CC703E"
          />

          {/* Sage rod */}
          <rect
            x="54"
            y="102"
            width="38"
            height="18"
            rx="9"
            transform="rotate(-38 73 111)"
            fill="#A9C4AA"
          />

          {/* Deep green rod */}
          <path
            d="M 148 118 Q 158 130 152 142"
            fill="none"
            stroke="#14382C"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="92"
            y="102"
            width="60"
            height="22"
            rx="11"
            transform="rotate(14 122 113)"
            fill="#14382C"
          />
          <circle cx="136" cy="116" r="3.5" fill="#A9C4AA" />
        </svg>
      ) : visualKind === "trophy-64" ? (
        <svg
          viewBox="0 0 220 180"
          className="h-40 w-auto"
          role="img"
          aria-label="64th Kalolsavam Gold Cup illustration"
        >
          <circle cx="110" cy="90" r="74" fill="#F6F0E3" />
          {/* Handles */}
          <path
            d="M 74 58 C 54 58, 54 90, 74 90"
            fill="none"
            stroke="#CC703E"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 146 58 C 166 58, 166 90, 146 90"
            fill="none"
            stroke="#CC703E"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M 74 44 H 146 V 84 C 146 108, 128 118, 110 118 C 92 118, 74 108, 74 84 Z"
            fill="#E6A63A"
          />
          <text
            x="110"
            y="88"
            textAnchor="middle"
            fill="#14382C"
            fontSize="28"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            64
          </text>
          {/* Stem & base */}
          <rect x="103" y="116" width="14" height="18" fill="#E6A63A" />
          <rect x="84" y="134" width="52" height="10" rx="4" fill="#14382C" />
          <rect x="74" y="144" width="72" height="10" rx="4" fill="#14382C" />
          {/* Sparkle accents */}
          <path d="M 46 68 L 50 76 L 58 80 L 50 84 L 46 92 L 42 84 L 34 80 L 42 76 Z" fill="#CC703E" />
          <path d="M 172 104 L 175 110 L 181 113 L 175 116 L 172 122 L 169 116 L 163 113 L 169 110 Z" fill="#4F735B" />
        </svg>
      ) : visualKind === "double-decker-bridge" ? (
        <svg
          viewBox="0 0 260 170"
          className="h-40 w-auto"
          role="img"
          aria-label="Double-decker bridge across Pamba river illustration"
        >
          <text
            x="130"
            y="24"
            textAnchor="middle"
            fill="#4F735B"
            fontSize="13"
            fontWeight="600"
          >
            2 levels
          </text>
          {/* Upper rail */}
          <line x1="28" y1="42" x2="232" y2="42" stroke="#C5B58B" strokeWidth="3" />
          <line x1="34" y1="42" x2="34" y2="62" stroke="#C5B58B" strokeWidth="2.5" />
          <line x1="226" y1="42" x2="226" y2="62" stroke="#C5B58B" strokeWidth="2.5" />
          {/* Vehicle on upper road */}
          <rect x="74" y="47" width="32" height="14" rx="5" fill="#CC703E" />
          {/* Upper deck */}
          <rect x="24" y="61" width="212" height="10" rx="2" fill="#14382C" />
          {/* Pedestrian on lower deck */}
          <circle cx="164" cy="83" r="4.5" fill="#E6A63A" />
          <rect x="160" y="88" width="8" height="11" rx="3" fill="#E6A63A" />
          {/* Lower walkway deck */}
          <rect x="24" y="99" width="212" height="10" rx="2" fill="#14382C" />
          {/* Pillars */}
          <rect x="52" y="61" width="9" height="68" fill="#14382C" />
          <rect x="125" y="61" width="9" height="68" fill="#14382C" />
          <rect x="198" y="61" width="9" height="68" fill="#14382C" />
          {/* River */}
          <rect x="14" y="122" width="232" height="42" rx="10" fill="#A9C4AA" />
          <path
            d="M 28 143 Q 48 136 68 143 T 108 143 T 148 143 T 188 143 T 228 143"
            fill="none"
            stroke="#F6F0E3"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Boat */}
          <path d="M 150 134 H 196 L 188 145 H 158 Z" fill="#A54B22" />
          <path d="M 164 134 Q 173 125 182 134 Z" fill="#F6F0E3" />
        </svg>
      ) : null}

      {caption && (
        <figcaption className="text-[13px] text-[#14382C]/75 font-medium text-center">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
