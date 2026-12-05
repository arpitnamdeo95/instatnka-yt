"use client";

import React, { useEffect, useState } from "react";
import { brandConfig } from "@/config/brand";
import { captureAndGetUtm, trackMetaEvent } from "@/lib/meta";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      captureAndGetUtm();
      const consent = localStorage.getItem("instantka_tracking_consent");
      if (!consent) {
        setVisible(true);
      } else if (consent === "accepted") {
        trackMetaEvent({ eventName: "PageView" });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const accept = () => {
    localStorage.setItem("instantka_tracking_consent", "accepted");
    setVisible(false);
    trackMetaEvent({ eventName: "PageView" });
  };

  const decline = () => {
    localStorage.setItem("instantka_tracking_consent", "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-40 rounded-2xl border border-forest/20 bg-cream-2 p-4 shadow-xl">
      <p className="text-xs text-ink leading-relaxed">
        <strong>{brandConfig.name}</strong> uses essential cookies and Meta Pixel to measure course ad performance and save your progress.
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={decline}
          className="px-3 py-1.5 text-xs font-semibold text-muted hover:text-forest cursor-pointer"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={accept}
          className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-cream-2 hover:bg-forest-2 cursor-pointer"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
