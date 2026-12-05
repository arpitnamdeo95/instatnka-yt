"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface EbookPageItem {
  pageNumber: number;
  url: string;
}

interface SlideEbookViewerProps {
  pages: EbookPageItem[];
  watermarkLabel: string;
  initialPage?: number;
  onPageChange?: (page: number) => void;
}

export function SlideEbookViewer({
  pages,
  watermarkLabel,
  initialPage = 1,
  onPageChange,
}: SlideEbookViewerProps) {
  const [pageIdx, setPageIdx] = useState(Math.max(0, initialPage - 1));
  const [zoom, setZoom] = useState(1);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const currentPage = pages[pageIdx] ?? pages[0];

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, nextIdx));
    setPageIdx(clamped);
    onPageChange?.(clamped + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(pageIdx + 1);
      if (e.key === "ArrowLeft") goTo(pageIdx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!currentPage) return null;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="print:hidden rounded-2xl border-2 border-forest/20 bg-cream-2 p-4 space-y-4 select-none"
    >
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-3">
        <div className="text-xs font-mono font-bold text-forest">
          Slide {pageIdx + 1} of {pages.length}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoom(1)}
            aria-label="Fit to width"
          >
            <Maximize className="h-3.5 w-3.5" /> Fit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-sand overflow-hidden">
        <div
          className="h-full bg-terracotta transition-all"
          style={{ width: `${((pageIdx + 1) / pages.length) * 100}%` }}
        />
      </div>

      {/* Swipeable Slide Canvas */}
      <div
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX;
          const diff = touchStartX - endX;
          if (diff > 45) goTo(pageIdx + 1);
          if (diff < -45) goTo(pageIdx - 1);
          setTouchStartX(null);
        }}
        className="relative overflow-auto rounded-xl border border-forest/15 bg-sand/30 flex justify-center p-2 max-h-[75vh]"
      >
        <div
          className="relative inline-block transition-transform origin-top"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentPage.url}
            alt={`E-Book Slide ${currentPage.pageNumber}`}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            className="max-w-full h-auto rounded-lg shadow-md pointer-events-none"
          />

          {/* Dynamic Watermark Overlay on Every Slide */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-3 place-items-center opacity-20"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                className="-rotate-12 font-mono text-xs sm:text-sm font-bold text-forest"
              >
                {watermarkLabel}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Slide Navigation */}
      <div className="flex items-center justify-between pt-1">
        <Button
          variant="outline"
          size="sm"
          disabled={pageIdx === 0}
          onClick={() => goTo(pageIdx - 1)}
        >
          <ChevronLeft className="h-4 w-4" /> Previous Page
        </Button>
        <span className="text-[11px] text-muted hidden sm:inline">
          Swipe on mobile or use ← / → arrow keys
        </span>
        <Button
          variant="primary"
          size="sm"
          disabled={pageIdx === pages.length - 1}
          onClick={() => goTo(pageIdx + 1)}
        >
          Next Page <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
