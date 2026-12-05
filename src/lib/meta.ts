"use client";

export interface UtmPayload {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
}

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : undefined;
}

export function captureAndGetUtm(): UtmPayload {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh: UtmPayload = {};
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "fbclid",
    ] as const;

    let hasFresh = false;
    for (const k of keys) {
      const val = params.get(k);
      if (val) {
        fresh[k] = val;
        hasFresh = true;
      }
    }

    const storedRaw = localStorage.getItem("instantka_utm");
    const stored: UtmPayload = storedRaw ? JSON.parse(storedRaw) : {};
    const merged: UtmPayload = hasFresh ? { ...stored, ...fresh } : stored;

    if (hasFresh) {
      localStorage.setItem("instantka_utm", JSON.stringify(merged));
    }

    const fbp = getCookie("_fbp");
    const fbc =
      getCookie("_fbc") ||
      (merged.fbclid ? `fb.1.${Date.now()}.${merged.fbclid}` : undefined);

    return { ...merged, fbp, fbc };
  } catch {
    return {};
  }
}

export function generateEventId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export async function trackMetaEvent(params: {
  eventName: "PageView" | "ViewContent" | "Lead" | "InitiateCheckout" | "Purchase";
  eventId?: string;
  email?: string;
  phone?: string;
  valueInr?: number;
}) {
  // Strictly block Meta Pixel & CAPI until visitor accepts cookie/tracking consent
  if (
    typeof window !== "undefined" &&
    localStorage.getItem("instantka_tracking_consent") !== "accepted"
  ) {
    return null;
  }

  const eventId = params.eventId || generateEventId(params.eventName.toLowerCase());
  const utm = captureAndGetUtm();

  // Client-side Meta Pixel
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq(
      "track",
      params.eventName,
      {
        value: params.valueInr ?? 0,
        currency: "INR",
      },
      { eventID: eventId }
    );
  }

  // Server-side Conversions API (deduplicated via shared eventId)
  try {
    await fetch("/api/meta/capi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        eventName: params.eventName,
        email: params.email,
        phone: params.phone,
        valuePaise: params.valueInr ? params.valueInr * 100 : undefined,
        utm,
        eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
      }),
    });
  } catch {
    // Non-blocking analytics
  }

  return eventId;
}
