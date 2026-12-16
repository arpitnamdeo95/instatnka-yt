import { microgkConfig } from "@/config/microgk";

export interface GuestQuestionProgress {
  questionId: string;
  selectedOption?: number;
  isCorrect?: boolean;
  recallStatus?: "knew" | "missed";
  revisionStage: 0 | 1 | 2;
  nextRevisionAt: string; // ISO date string
  updatedAt: string;
}

export interface GuestState {
  anonId: string;
  attempts: Record<string, GuestQuestionProgress>;
  completedModules: string[];
}

const ANON_KEY = "mgk_anon_id_v1";
const STATE_KEY = "mgk_guest_state_v1";

function generateAnonId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `mgk_${crypto.randomUUID()}`;
  }
  return `mgk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function computeNextRevisionIso(stage: 0 | 1 | 2, fromDate = new Date()): string {
  const days = stage === 0 ? microgkConfig.revisionDays[0] : microgkConfig.revisionDays[1];
  const next = new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

export function getOrCreateGuestState(): GuestState {
  if (typeof window === "undefined") {
    return { anonId: "mgk_ssr", attempts: {}, completedModules: [] };
  }
  try {
    let anonId = localStorage.getItem(ANON_KEY);
    if (!anonId) {
      anonId = generateAnonId();
      localStorage.setItem(ANON_KEY, anonId);
    }
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GuestState>;
      return {
        anonId,
        attempts: parsed.attempts && typeof parsed.attempts === "object" ? parsed.attempts : {},
        completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      };
    }
    const initial: GuestState = { anonId, attempts: {}, completedModules: [] };
    localStorage.setItem(STATE_KEY, JSON.stringify(initial));
    return initial;
  } catch {
    return { anonId: generateAnonId(), attempts: {}, completedModules: [] };
  }
}

export function saveGuestState(state: GuestState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ANON_KEY, state.anonId);
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors in restricted in-app browsers
  }
}

export function recordGuestAnswer(
  questionId: string,
  selectedOption: number,
  isCorrect: boolean
): GuestState {
  const state = getOrCreateGuestState();
  const prev = state.attempts[questionId];
  const nextStage: 0 | 1 | 2 = isCorrect ? (prev?.revisionStage === 1 ? 2 : 1) : 0;
  const now = new Date();
  state.attempts[questionId] = {
    questionId,
    selectedOption,
    isCorrect,
    recallStatus: prev?.recallStatus,
    revisionStage: nextStage,
    nextRevisionAt: computeNextRevisionIso(nextStage, now),
    updatedAt: now.toISOString(),
  };
  saveGuestState(state);
  return state;
}

export function recordGuestRecall(
  questionId: string,
  recallStatus: "knew" | "missed"
): GuestState {
  const state = getOrCreateGuestState();
  const prev = state.attempts[questionId];
  const nextStage: 0 | 1 | 2 = recallStatus === "knew" ? 1 : 0;
  const now = new Date();
  state.attempts[questionId] = {
    questionId,
    selectedOption: prev?.selectedOption,
    isCorrect: prev?.isCorrect,
    recallStatus,
    revisionStage: nextStage,
    nextRevisionAt: computeNextRevisionIso(nextStage, now),
    updatedAt: now.toISOString(),
  };
  saveGuestState(state);
  return state;
}

export function markModuleCompleted(moduleSlug: string): GuestState {
  const state = getOrCreateGuestState();
  if (!state.completedModules.includes(moduleSlug)) {
    state.completedModules.push(moduleSlug);
    saveGuestState(state);
  }
  return state;
}

export function getDueRevisionQuestionIds(state: GuestState, now = new Date()): string[] {
  const nowMs = now.getTime();
  return Object.values(state.attempts)
    .filter((a) => {
      if (!a.nextRevisionAt) return false;
      const dueMs = new Date(a.nextRevisionAt).getTime();
      return !Number.isNaN(dueMs) && dueMs <= nowMs;
    })
    .map((a) => a.questionId);
}
