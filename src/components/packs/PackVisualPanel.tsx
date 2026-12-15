"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import type { SlideVisualType } from "@/lib/micro-packs";

interface PackVisualPanelProps {
  visualType?: SlideVisualType;
  imageUrl?: string;
  highlightKey?: string;
  caption?: string;
  title?: string;
  accentColor?: string;
}

/**
 * Interactive SVG diagram of the Indus & its 5 tributaries matching the prototype visual.
 * Highlights the active river(s) in vivid pink/accent while keeping others soft slate-blue.
 */
function IndusRiverMap({
  highlight = "all",
  accent = "#EC135F",
}: {
  highlight?: string;
  accent?: string;
}) {
  const h = highlight.toLowerCase();
  const isLit = (key: string) => h === "all" || h === key;
  const strokeFor = (key: string) => (isLit(key) ? accent : "#4E79A7");
  const widthFor = (key: string) => (isLit(key) ? 5.5 : 3.2);
  const labelColor = (key: string) => (isLit(key) ? accent : "#E2E8F0");

  return (
    <svg
      viewBox="0 0 560 360"
      className="w-full h-full rounded-2xl bg-[#132234]"
      role="img"
      aria-label="Indus River System Map"
    >
      {/* Subtle geographic labels */}
      <text x="485" y="34" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Tibet
      </text>
      <text x="325" y="102" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Ladakh
      </text>
      <text x="26" y="318" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Arabian Sea
      </text>

      {/* Main Indus River */}
      <path
        d="M 495 56 C 365 56, 260 66, 212 108 C 166 150, 152 245, 96 332"
        fill="none"
        stroke={strokeFor("indus")}
        strokeWidth={widthFor("indus")}
        strokeLinecap="round"
      />
      <text
        x="375"
        y="46"
        fill={labelColor("indus")}
        fontSize="18"
        fontWeight="800"
      >
        Indus
      </text>

      {/* Panjnad Connector */}
      <path
        d="M 192 276 L 146 300"
        fill="none"
        stroke={h === "all" ? "#4E79A7" : accent}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Jhelum */}
      <path
        d="M 288 134 C 260 170, 224 218, 192 276"
        fill="none"
        stroke={strokeFor("jhelum")}
        strokeWidth={widthFor("jhelum")}
        strokeLinecap="round"
      />
      <text
        x="212"
        y="124"
        fill={labelColor("jhelum")}
        fontSize="17"
        fontWeight="700"
      >
        Jhelum
      </text>

      {/* Chenab */}
      <path
        d="M 342 146 C 296 186, 245 230, 192 276"
        fill="none"
        stroke={strokeFor("chenab")}
        strokeWidth={widthFor("chenab")}
        strokeLinecap="round"
      />
      <text
        x="342"
        y="138"
        fill={labelColor("chenab")}
        fontSize="17"
        fontWeight="700"
      >
        Chenab
      </text>

      {/* Ravi */}
      <path
        d="M 390 182 C 334 218, 266 250, 192 276"
        fill="none"
        stroke={strokeFor("ravi")}
        strokeWidth={widthFor("ravi")}
        strokeLinecap="round"
      />
      <text
        x="390"
        y="196"
        fill={labelColor("ravi")}
        fontSize="16"
        fontWeight="700"
      >
        Ravi
      </text>

      {/* Beas (ends at Harike) */}
      <path
        d="M 418 168 C 402 194, 378 214, 355 234"
        fill="none"
        stroke={strokeFor("beas")}
        strokeWidth={widthFor("beas")}
        strokeLinecap="round"
      />
      <text
        x="416"
        y="164"
        fill={labelColor("beas")}
        fontSize="16"
        fontWeight="700"
      >
        Beas
      </text>

      {/* Sutlej */}
      <path
        d="M 516 106 C 474 158, 418 205, 355 234 C 304 256, 246 270, 192 276"
        fill="none"
        stroke={strokeFor("sutlej")}
        strokeWidth={widthFor("sutlej")}
        strokeLinecap="round"
      />
      <text
        x="458"
        y="96"
        fill={labelColor("sutlej")}
        fontSize="18"
        fontWeight="700"
      >
        Sutlej
      </text>

      {/* Harike Confluence Dot */}
      <circle cx="355" cy="234" r="6" fill="#FFFFFF" />
      <text x="366" y="252" fill="#CBD5E1" fontSize="14" fontWeight="600">
        Harike
      </text>

      {/* Near Karachi Mouth Dot */}
      <circle cx="96" cy="332" r="6.5" fill="#FFFFFF" />
      <text x="110" y="338" fill="#CBD5E1" fontSize="14" fontWeight="600">
        near Karachi
      </text>
    </svg>
  );
}

export function PackVisualPanel({
  visualType = "concept-card",
  imageUrl,
  highlightKey,
  caption,
  title,
  accentColor = "#EC135F",
}: PackVisualPanelProps) {
  if (visualType === "image" && imageUrl) {
    return (
      <div className="rounded-3xl bg-[#221723] border border-white/10 p-4 flex flex-col justify-between min-h-[290px] sm:min-h-[340px]">
        <div className="relative flex-1 rounded-2xl overflow-hidden bg-[#132234] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={caption || title || "Topic visual"}
            className="w-full h-full object-contain max-h-[300px]"
          />
        </div>
        {caption && (
          <p className="mt-3 text-xs text-slate-300/90 text-center font-medium">{caption}</p>
        )}
      </div>
    );
  }

  if (visualType === "indus-map") {
    return (
      <div className="rounded-3xl bg-[#221723] border border-white/10 p-4 flex flex-col justify-between min-h-[290px] sm:min-h-[340px]">
        <div className="flex-1 flex items-center justify-center">
          <IndusRiverMap highlight={highlightKey || "all"} accent={accentColor} />
        </div>
        {caption && (
          <p className="mt-3 text-xs text-slate-300/90 text-center font-medium">{caption}</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-[#221723] border border-white/10 p-6 flex flex-col items-center justify-center text-center min-h-[290px] sm:min-h-[340px] relative overflow-hidden">
      <div
        className="absolute -top-20 -right-20 h-56 w-56 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: accentColor }}
      />
      <span
        className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg"
        style={{ backgroundColor: accentColor }}
      >
        <Sparkles className="h-7 w-7" />
      </span>
      <p className="text-xs font-bold uppercase tracking-widest text-amber-300 mb-2">
        Key Visual Anchor
      </p>
      <h4 className="text-xl sm:text-2xl font-extrabold text-white max-w-sm leading-snug">
        {caption || title || "Focus & Recall"}
      </h4>
    </div>
  );
}
