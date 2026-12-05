"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Crest3DScene = dynamic(() => import("@/components/3d/Crest3DScene"), {
  ssr: false,
});

export function Crest3DContainer() {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
        const cores = navigator.hardwareConcurrency || 4;
        if (!reduced && gl && cores > 2) {
          setCanRender3D(true);
        }
      } catch {
        setCanRender3D(false);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!canRender3D) {
    return (
      <div className="h-64 sm:h-72 rounded-3xl border border-gold/30 bg-white/5 flex items-center justify-center text-xs font-mono text-gold">
        Interactive 3D Crest Preview
      </div>
    );
  }

  return (
    <div className="relative h-64 sm:h-80 w-full rounded-3xl border border-gold/25 bg-gradient-to-b from-white/10 to-transparent backdrop-blur-xs overflow-hidden shadow-2xl">
      <Crest3DScene />
      <span className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-black/40 px-2.5 py-0.5 font-mono text-[10px] text-gold">
        Drag to rotate 3D
      </span>
    </div>
  );
}
