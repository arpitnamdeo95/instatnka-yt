import { getOrCreateGuestState } from "@/lib/microgk-guest";

const UTM_STORAGE_KEY = "mgk_utm_v1";
const SENT_EVENTS_KEY = "mgk_sent_events_v1";

export type MicroGkEventName =
  | "PageView"
  | "ViewContent"
  | "AnsweredQ1"
  | "SampleCompleted"
  | "InitiateCheckout"
  | "Purchase";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function captureMicroGkUtms(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const existingRaw = localStorage.getItem(UTM_STORAGE_KEY);
    const existing: Record<string, string> = existingRaw ? JSON.parse(existingRaw) : {};
    let changed = false;
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]) {
      const val = params.get(key);
      if (val) {
        existing[key] = val;
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(existing));
    }
    return existing;
  } catch {
    return {};
  }
}

export function getStoredMicroGkUtms(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function hasSentEvent(dedupKey: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = sessionStorage.getItem(SENT_EVENTS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    return list.includes(dedupKey);
  } catch {
    return false;
  }
}

function markEventSent(dedupKey: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(SENT_EVENTS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(dedupKey)) {
      list.push(dedupKey);
      sessionStorage.setItem(SENT_EVENTS_KEY, JSON.stringify(list.slice(-40)));
    }
  } catch {
    // ignore
  }
}

export function trackMicroGkEvent(params: {
  eventName: MicroGkEventName;
  moduleSlug?: string;
  eventId?: string;
  valueInr?: number;
  dedupKey?: string;
}): void {
  if (typeof window === "undefined") return;
  if (params.dedupKey && hasSentEvent(params.dedupKey)) return;
  if (params.dedupKey) markEventSent(params.dedupKey);

  const guest = getOrCreateGuestState();
  const utm = getStoredMicroGkUtms();
  const eventId =
    params.eventId ||
    `mgk_${params.eventName}_${guest.anonId.slice(-8)}_${Date.now().toString(36)}`;

  // 1. Browser Meta Pixel (if loaded)
  try {
    if (typeof window.fbq === "function") {
      const standardEvents = ["PageView", "ViewContent", "InitiateCheckout", "Purchase"];
      const method = standardEvents.includes(params.eventName) ? "track" : "trackCustom";
      const payload: Record<string, unknown> = {};
      if (params.moduleSlug) payload.content_name = params.moduleSlug;
      if (typeof params.valueInr === "number") {
        payload.value = params.valueInr;
        payload.currency = "INR";
      }
      window.fbq(method, params.eventName, payload, { eventID: eventId });
    }
  } catch {
    // ignore pixel errors in restricted in-app browsers
  }

  // 2. Server-side funnel log + Meta Conversions API deduplicated forwarding
  fetch("/api/microgk/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      anonId: guest.anonId,
      eventName: params.eventName,
      eventId,
      moduleSlug: params.moduleSlug,
      valueInr: params.valueInr,
      utm,
      sourceUrl: window.location.href,
    }),
    keepalive: true,
  }).catch(() => {});
}
