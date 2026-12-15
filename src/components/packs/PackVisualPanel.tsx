"use client";

import React from "react";
import { Compass } from "lucide-react";
import type { SlideVisualType } from "@/lib/micro-packs";

interface PackVisualPanelProps {
  visualType?: SlideVisualType;
  imageUrl?: string;
  highlightKey?: string;
  caption?: string;
  title?: string;
  bare?: boolean;
}

function IndusRiverMap({ highlight = "all" }: { highlight?: string }) {
  const h = highlight.toLowerCase();
  const isLit = (key: string) => h === "all" || h === key;
  const strokeFor = (key: string) => (isLit(key) ? "#F43F5E" : "#334155");
  const widthFor = (key: string) => (isLit(key) ? 5.2 : 2.8);
  const labelColor = (key: string) => (isLit(key) ? "#FDA4AF" : "#CBD5E1");

  return (
    <svg
      viewBox="0 0 560 360"
      className="w-full h-full max-h-full rounded-xl bg-[#0B1120]"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Indus River System Map"
    >
      <text x="485" y="34" fill="#94A3B8" fontSize="13" fontStyle="italic">
        Tibet
      </text>
      <text x="325" y="102" fill="#94A3B8" fontSize="13" fontStyle="italic">
        Ladakh
      </text>
      <text x="26" y="318" fill="#94A3B8" fontSize="13" fontStyle="italic">
        Arabian Sea
      </text>

      <path
        d="M 495 56 C 365 56, 260 66, 212 108 C 166 150, 152 245, 96 332"
        fill="none"
        stroke={strokeFor("indus")}
        strokeWidth={widthFor("indus")}
        strokeLinecap="round"
      />
      <text x="375" y="46" fill={labelColor("indus")} fontSize="17" fontWeight="800">
        Indus
      </text>

      <path
        d="M 192 276 L 146 300"
        fill="none"
        stroke="#F43F5E"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      <path
        d="M 288 134 C 260 170, 224 218, 192 276"
        fill="none"
        stroke={strokeFor("jhelum")}
        strokeWidth={widthFor("jhelum")}
        strokeLinecap="round"
      />
      <text x="212" y="124" fill={labelColor("jhelum")} fontSize="16" fontWeight="700">
        Jhelum
      </text>

      <path
        d="M 342 146 C 296 186, 245 230, 192 276"
        fill="none"
        stroke={strokeFor("chenab")}
        strokeWidth={widthFor("chenab")}
        strokeLinecap="round"
      />
      <text x="342" y="138" fill={labelColor("chenab")} fontSize="16" fontWeight="700">
        Chenab
      </text>

      <path
        d="M 390 182 C 334 218, 266 250, 192 276"
        fill="none"
        stroke={strokeFor("ravi")}
        strokeWidth={widthFor("ravi")}
        strokeLinecap="round"
      />
      <text x="390" y="196" fill={labelColor("ravi")} fontSize="15" fontWeight="700">
        Ravi
      </text>

      <path
        d="M 418 168 C 402 194, 378 214, 355 234"
        fill="none"
        stroke={strokeFor("beas")}
        strokeWidth={widthFor("beas")}
        strokeLinecap="round"
      />
      <text x="416" y="164" fill={labelColor("beas")} fontSize="15" fontWeight="700">
        Beas
      </text>

      <path
        d="M 516 106 C 474 158, 418 205, 355 234 C 304 256, 246 270, 192 276"
        fill="none"
        stroke={strokeFor("sutlej")}
        strokeWidth={widthFor("sutlej")}
        strokeLinecap="round"
      />
      <text x="458" y="96" fill={labelColor("sutlej")} fontSize="17" fontWeight="700">
        Sutlej
      </text>

      <circle cx="355" cy="234" r="5.5" fill="#FFFFFF" />
      <text x="366" y="252" fill="#E2E8F0" fontSize="13" fontWeight="600">
        Harike
      </text>

      <circle cx="96" cy="332" r="6" fill="#FFFFFF" />
      <text x="110" y="338" fill="#E2E8F0" fontSize="13" fontWeight="600">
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
  bare = false,
}: PackVisualPanelProps) {
  const inner =
    visualType === "image" && imageUrl ? (
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100 dark:bg-[#0B1120] flex items-center justify-center p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={caption || title || "Topic visual"}
          className="w-full h-full object-contain"
        />
      </div>
    ) : visualType === "indus-map" ? (
      <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#0B1120] p-2">
        <IndusRiverMap highlight={highlightKey || "all"} />
      </div>
    ) : (
      <div className="w-full h-full rounded-xl bg-[#0B1120] text-white p-6 flex flex-col items-center justify-center text-center">
        <span className="h-12 w-12 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center mb-3.5 text-indigo-300">
          <Compass className="h-6 w-6" />
        </span>
        <p className="text-[10px] font-bold uppercase tracking-widest text-rose-400 mb-1.5">
          Key Visual Summary
        </p>
        <h4 className="font-serif text-lg sm:text-xl font-bold text-white max-w-xs leading-snug">
          {caption || title || "Focus & Recall"}
        </h4>
      </div>
    );

  if (bare) {
    return <div className="w-full h-full min-h-0 flex flex-col">{inner}</div>;
  }

  return (
    <div className="h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
          Visual Diagram
        </span>
        {caption && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {caption}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-[260px] p-4 flex items-center justify-center">{inner}</div>
    </div>
  );
}
