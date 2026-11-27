"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Fallback2DHero } from "./Fallback2DHero";

const LazyTrainScene = dynamic(() => import("./TrainScene"), {
  ssr: false,
  loading: () => <Fallback2DHero />,
});

function shouldUse2DFallback(): boolean {
  if (typeof window === "undefined") return true;

  // 1. Respect prefers-reduced-motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }

  // 2. Check Save-Data or slow connection
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && ["slow-2g", "2g"].includes(nav.connection.effectiveType)) {
    return true;
  }

  // 3. Hardware concurrency & RAM check for low-end devices
  if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency < 2) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 2) {
    return true;
  }

  // 4. WebGL capability check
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
  const scrollProgress = useRef(0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMounted(true);
      setUseFallback(shouldUse2DFallback());
    });

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        scrollProgress.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!mounted || useFallback) {
    return <Fallback2DHero />;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#0A1128] via-[#111936] to-[#0A1128]"
    >
      <LazyTrainScene scrollProgress={scrollProgress} />
    </div>
  );
}
