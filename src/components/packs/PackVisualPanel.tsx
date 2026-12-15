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
  const strokeFor = (key: string) => (isLit(key) ? "#3B82F6" : "#334155");
  const widthFor = (key: string) => (isLit(key) ? 5 : 2.8);
  const labelColor = (key: string) => (isLit(key) ? "#93C5FD" : "#94A3B8");

  return (
    <svg
      viewBox="0 0 560 360"
      className="w-full h-full max-h-full rounded-xl bg-[#0F172A]"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Indus River System Map"
    >
      <text x="485" y="34" fill="#64748B" fontSize="13" fontStyle="italic">
        Tibet
      </text>
      <text x="325" y="102" fill="#64748B" fontSize="13" fontStyle="italic">
        Ladakh
      </text>
      <text x="26" y="318" fill="#64748B" fontSize="13" fontStyle="italic">
        Arabian Sea
      </text>

      <path
        d="M 495 56 C 365 56, 260 66, 212 108 C 166 150, 152 245, 96 332"
        fill="none"
        stroke={strokeFor("indus")}
        strokeWidth={widthFor("indus")}
        strokeLinecap="round"
      />
      <text x="375" y="46" fill={labelColor("indus")} fontSize="17" fontWeight="700">
        Indus
      </text>

      <path
        d="M 192 276 L 146 300"
        fill="none"
        stroke="#3B82F6"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M 288 134 C 260 170, 224 218, 192 276"
        fill="none"
        stroke={strokeFor("jhelum")}
        strokeWidth={widthFor("jhelum")}
        strokeLinecap="round"
      />
      <text x="212" y="124" fill={labelColor("jhelum")} fontSize="16" fontWeight="600">
        Jhelum
      </text>

      <path
        d="M 342 146 C 296 186, 245 230, 192 276"
        fill="none"
        stroke={strokeFor("chenab")}
        strokeWidth={widthFor("chenab")}
        strokeLinecap="round"
      />
      <text x="342" y="138" fill={labelColor("chenab")} fontSize="16" fontWeight="600">
        Chenab
      </text>

      <path
        d="M 390 182 C 334 218, 266 250, 192 276"
        fill="none"
        stroke={strokeFor("ravi")}
        strokeWidth={widthFor("ravi")}
        strokeLinecap="round"
      />
      <text x="390" y="196" fill={labelColor("ravi")} fontSize="15" fontWeight="600">
        Ravi
      </text>

      <path
        d="M 418 168 C 402 194, 378 214, 355 234"
        fill="none"
        stroke={strokeFor("beas")}
        strokeWidth={widthFor("beas")}
        strokeLinecap="round"
      />
      <text x="416" y="164" fill={labelColor("beas")} fontSize="15" fontWeight="600">
        Beas
      </text>

      <path
        d="M 516 106 C 474 158, 418 205, 355 234 C 304 256, 246 270, 192 276"
        fill="none"
        stroke={strokeFor("sutlej")}
        strokeWidth={widthFor("sutlej")}
        strokeLinecap="round"
      />
      <text x="458" y="96" fill={labelColor("sutlej")} fontSize="17" fontWeight="600">
        Sutlej
      </text>

      <circle cx="355" cy="234" r="5" fill="#FFFFFF" />
      <text x="366" y="252" fill="#CBD5E1" fontSize="13" fontWeight="500">
        Harike
      </text>

      <circle cx="96" cy="332" r="5.5" fill="#FFFFFF" />
      <text x="110" y="338" fill="#CBD5E1" fontSize="13" fontWeight="500">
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
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={caption || title || "Topic visual"}
          className="w-full h-full object-contain"
        />
      </div>
    ) : visualType === "indus-map" ? (
      <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] p-2">
        <IndusRiverMap highlight={highlightKey || "all"} />
      </div>
    ) : (
      <div className="w-full h-full rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-6 flex flex-col items-center justify-center text-center">
        <span className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200/60 dark:border-blue-500/20 flex items-center justify-center mb-3.5 text-blue-600 dark:text-blue-400">
          <Compass className="h-5 w-5" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
          Key Concept
        </p>
        <h4 className="font-serif text-lg sm:text-xl font-bold text-zinc-900 dark:text-white max-w-xs leading-snug">
          {caption || title || "Focus & Recall"}
        </h4>
      </div>
    );

  if (bare) {
    return <div className="w-full h-full min-h-0 flex flex-col">{inner}</div>;
  }

  return (
    <div className="h-full rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
          Visual Reference
        </span>
        {caption && (
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {caption}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-[260px] p-4 flex items-center justify-center">{inner}</div>
    </div>
  );
}
