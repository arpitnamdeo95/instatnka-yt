"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Fallback2DHero } from "./Fallback2DHero";

const LazyKnowledgeScene = dynamic(() => import("./KnowledgeScene"), {
  ssr: false,
  loading: () => <Fallback2DHero />,
});

function shouldUse2DFallback(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && ["slow-2g", "2g"].includes(nav.connection.effectiveType)) {
    return true;
  }
  if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency < 2) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 2) {
    return true;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return true;
  } catch {
    return true;
  }

  return false;
}

export function SceneContainer() {
  const [useFallback, setUseFallback] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMounted(true);
      setUseFallback(shouldUse2DFallback());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!mounted || useFallback) {
    return (
      <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] flex items-center justify-center">
        <div className="absolute inset-0 sun-glow-bg pointer-events-none" />
        <Fallback2DHero />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] flex items-center justify-center">
      <div className="absolute inset-0 sun-glow-bg pointer-events-none" />
      <div className="relative w-full max-w-[360px] h-full rounded-t-[180px] border-[3px] border-forest bg-cream-2 overflow-hidden shadow-[10px_14px_0px_rgba(18,56,41,0.12)]">
        <LazyKnowledgeScene />
      </div>
    </div>
  );
}
