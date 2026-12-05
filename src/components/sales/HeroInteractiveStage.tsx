"use client";

import React, { useState } from "react";
import { Play, Sparkles, BookOpen, ShieldCheck, Layers, CheckCircle2 } from "lucide-react";

interface HeroInteractiveStageProps {
  previewPlaying: boolean;
  onPlayPreview: () => void;
  courseTitle: string;
}

/**
 * Studio-grade, mouse-reactive 3D-perspective interactive Course & Flashcard Stage.
 * Replaces primitive WebGL shapes with crisp, realistic, high-trust EdTech UI depth.
 */
export function HeroInteractiveStage({
  previewPlaying,
  onPlayPreview,
  courseTitle,
}: HeroInteractiveStageProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 10, y: px * 12 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      id="preview"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative py-4 sm:py-6 perspective-1000"
    >
      {/* Soft luminous halo behind the 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-peacock/30 via-gold/20 to-terracotta/25 blur-2xl opacity-80"
      />

      {/* Main 3D Tilting Showcase Frame */}
      <div
        style={{
          transform: previewPlaying
            ? "none"
            : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
        className="relative transition-transform duration-200 ease-out preserve-3d"
      >
        {/* Main Course Window Card */}
        <div className="rounded-3xl border border-white/15 bg-[#0D1A33]/95 backdrop-blur-xl p-3.5 sm:p-4 shadow-[0_28px_70px_rgba(4,10,24,0.65)]">
          {/* Window Top Chrome */}
          <div className="flex items-center justify-between px-2 pb-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-terracotta/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-gold/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-peacock/80" />
            </div>
            <span className="rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 font-mono text-[10px] text-gold tracking-wider uppercase">
              Free Sample Lesson • HD
            </span>
          </div>

          {/* Video Frame */}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#16294F] via-[#101E3A] to-[#091224] border border-white/10">
            {previewPlaying ? (
              <iframe
                className="absolute inset-0 h-full w-full"
                src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1"
                title={courseTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={onPlayPreview}
                className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-5 text-center cursor-pointer group"
              >
                {/* Decorative lesson slides backdrop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(245,176,65,0.6) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                />

                {/* Pulsing Play Button */}
                <div className="relative mb-4">
                  <span className="absolute -inset-3 rounded-full bg-terracotta/30 blur-md group-hover:bg-gold/40 transition-colors" />
                  <span className="relative h-16 w-16 rounded-full bg-gradient-to-br from-terracotta to-[#D64527] text-white flex items-center justify-center shadow-[0_10px_30px_rgba(232,93,63,0.55)] group-hover:scale-105 transition-transform">
                    <Play className="h-7 w-7 fill-current ml-1" />
                  </span>
                </div>

                <p className="font-serif text-lg sm:text-xl text-cream leading-snug max-w-xs">
                  Part 1: Top National Appointments &amp; Padma Awards 2026
                </p>
                <p className="mt-1.5 text-xs font-mono text-sage">
                  Tap to watch 16-min free preview • No signup needed
                </p>
              </button>
            )}
          </div>

          {/* Bottom Course Progress Strip inside Frame */}
          <div className="mt-3.5 px-2 flex items-center justify-between gap-3 text-[11px] text-sage">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-peacock shrink-0" />
              <span>Dynamic Watermark &amp; Resume Enabled</span>
            </div>
            <span className="font-mono font-bold text-gold shrink-0">16:00</span>
          </div>
        </div>

        {/* Floating Satellite Card 1: Top-Right 3D Flashcard Pill */}
        {!previewPlaying && (
          <div
            style={{ transform: "translateZ(36px)" }}
            className="hidden sm:flex absolute -top-5 -right-4 items-center gap-2.5 rounded-2xl border border-gold/35 bg-[#132548]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
          >
            <span className="h-8 w-8 rounded-xl bg-gold/20 text-gold flex items-center justify-center shrink-0">
              <Layers className="h-4 w-4" />
            </span>
            <div className="text-left">
              <p className="text-[10px] font-mono uppercase tracking-wider text-gold">
                3D Flashcard Ready
              </p>
              <p className="text-xs font-semibold text-cream">
                Article 324 • Day 1 → 14
              </p>
            </div>
          </div>
        )}

        {/* Floating Satellite Card 2: Bottom-Left E-Book Badge */}
        {!previewPlaying && (
          <div
            style={{ transform: "translateZ(28px)" }}
            className="hidden sm:flex absolute -bottom-5 -left-4 items-center gap-2.5 rounded-2xl border border-peacock/40 bg-[#0F2438]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.4)]"
          >
            <span className="h-8 w-8 rounded-xl bg-peacock/25 text-peacock flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4 text-teal-300" />
            </span>
            <div className="text-left">
              <p className="text-[10px] font-mono uppercase tracking-wider text-teal-300">
                Slide E-Book Included
              </p>
              <p className="text-xs font-semibold text-cream flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-gold" /> Swipe &amp; Zoom Revision
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Subtle micro-caption below stage */}
      <p className="mt-4 text-center text-[11px] font-mono text-sage/80 flex items-center justify-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-gold" />
        Interactive Preview • Smooth on 4G Mobile &amp; Desktop
      </p>
    </div>
  );
}
