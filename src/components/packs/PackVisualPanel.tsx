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

function IndusRiverMap({ highlight = "all" }: { highlight?: string }) {
  const h = highlight.toLowerCase();
  const isLit = (key: string) => h === "all" || h === key;
  const strokeFor = (key: string) => (isLit(key) ? "#38BDF8" : "#475569");
  const widthFor = (key: string) => (isLit(key) ? 5.5 : 3);
  const labelColor = (key: string) => (isLit(key) ? "#C9F269" : "#CBD5E1");

  return (
    <svg
      viewBox="0 0 560 360"
      className="w-full h-full rounded-2xl bg-[#0F172A]"
      role="img"
      aria-label="Indus River System Map"
    >
      <text x="485" y="34" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Tibet
      </text>
      <text x="325" y="102" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Ladakh
      </text>
      <text x="26" y="318" fill="#94A3B8" fontSize="14" fontStyle="italic">
        Arabian Sea
      </text>

      <path
        d="M 495 56 C 365 56, 260 66, 212 108 C 166 150, 152 245, 96 332"
        fill="none"
        stroke={strokeFor("indus")}
        strokeWidth={widthFor("indus")}
        strokeLinecap="round"
      />
      <text x="375" y="46" fill={labelColor("indus")} fontSize="18" fontWeight="800">
        Indus
      </text>

      <path
        d="M 192 276 L 146 300"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      <path
        d="M 288 134 C 260 170, 224 218, 192 276"
        fill="none"
        stroke={strokeFor("jhelum")}
        strokeWidth={widthFor("jhelum")}
        strokeLinecap="round"
      />
      <text x="212" y="124" fill={labelColor("jhelum")} fontSize="17" fontWeight="700">
        Jhelum
      </text>

      <path
        d="M 342 146 C 296 186, 245 230, 192 276"
        fill="none"
        stroke={strokeFor("chenab")}
        strokeWidth={widthFor("chenab")}
        strokeLinecap="round"
      />
      <text x="342" y="138" fill={labelColor("chenab")} fontSize="17" fontWeight="700">
        Chenab
      </text>

      <path
        d="M 390 182 C 334 218, 266 250, 192 276"
        fill="none"
        stroke={strokeFor("ravi")}
        strokeWidth={widthFor("ravi")}
        strokeLinecap="round"
      />
      <text x="390" y="196" fill={labelColor("ravi")} fontSize="16" fontWeight="700">
        Ravi
      </text>

      <path
        d="M 418 168 C 402 194, 378 214, 355 234"
        fill="none"
        stroke={strokeFor("beas")}
        strokeWidth={widthFor("beas")}
        strokeLinecap="round"
      />
      <text x="416" y="164" fill={labelColor("beas")} fontSize="16" fontWeight="700">
        Beas
      </text>

      <path
        d="M 516 106 C 474 158, 418 205, 355 234 C 304 256, 246 270, 192 276"
        fill="none"
        stroke={strokeFor("sutlej")}
        strokeWidth={widthFor("sutlej")}
        strokeLinecap="round"
      />
      <text x="458" y="96" fill={labelColor("sutlej")} fontSize="18" fontWeight="700">
        Sutlej
      </text>

      <circle cx="355" cy="234" r="6" fill="#FFFFFF" />
      <text x="366" y="252" fill="#CBD5E1" fontSize="14" fontWeight="600">
        Harike
      </text>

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
}: PackVisualPanelProps) {
  if (visualType === "image" && imageUrl) {
    return (
      <div className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-4 shadow-xs flex flex-col justify-between min-h-[290px] sm:min-h-[340px]">
        <div className="relative flex-1 rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0F172A] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={caption || title || "Topic visual"}
            className="w-full h-full object-contain max-h-[300px]"
          />
        </div>
        {caption && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center font-medium">
            {caption}
          </p>
        )}
      </div>
    );
  }

  if (visualType === "indus-map") {
    return (
      <div className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-4 shadow-xs flex flex-col justify-between min-h-[290px] sm:min-h-[340px]">
        <div className="flex-1 flex items-center justify-center">
          <IndusRiverMap highlight={highlightKey || "all"} />
        </div>
        {caption && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center font-medium">
            {caption}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-[26px] bg-gradient-to-br from-[#141B5E] via-[#1E3A8A] to-[#2563EB] text-white p-6 shadow-sm flex flex-col items-center justify-center text-center min-h-[290px] sm:min-h-[340px] relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#C9F269]/20 blur-3xl pointer-events-none" />
      <span className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 text-[#C9F269]">
        <Sparkles className="h-7 w-7" />
      </span>
      <p className="text-xs font-bold uppercase tracking-widest text-[#C9F269] mb-2">
        Key Visual Anchor
      </p>
      <h4 className="text-xl sm:text-2xl font-extrabold text-white max-w-sm leading-snug">
        {caption || title || "Focus & Recall"}
      </h4>
    </div>
  );
}
