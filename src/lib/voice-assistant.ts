"use client";

/**
 * 100% Free Browser Voice Assistant
 * - Uses Web Speech Synthesis API with smart neural/enhanced voice ranking (en-IN, en-GB, en-US, hi-IN)
 * - Uses Web Speech Recognition API (when supported) for hands-free voice commands ("next", "back", "repeat", "pause", "quiz")
 */

import { cleanNarrationText } from "@/lib/narration-clean";

export interface VoiceOption {
  id: string;
  name: string;
  lang: string;
  qualityScore: number;
  voice: SpeechSynthesisVoice;
}

const PREFERRED_VOICE_PATTERNS: Array<{ match: RegExp; bonus: number }> = [
  { match: /natural|neural|online/i, bonus: 60 },
  { match: /google/i, bonus: 45 },
  { match: /enhanced|premium|siri/i, bonus: 40 },
  { match: /neerja|swara|rishi|isha|veena|samantha|daniel|karen|aria|jenny/i, bonus: 35 },
  { match: /en-IN/i, bonus: 30 },
  { match: /hi-IN/i, bonus: 20 },
  { match: /en-GB|en-US/i, bonus: 15 },
];

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getRankedVoices(): VoiceOption[] {
  if (!isSpeechSynthesisSupported()) return [];
  const raw = window.speechSynthesis.getVoices();
  if (!raw.length) return [];

  const filtered = raw.filter((v) => /^(en|hi)/i.test(v.lang));
  const pool = filtered.length > 0 ? filtered : raw;

  return pool
    .map((voice) => {
      let score = voice.localService ? 10 : 25;
      const haystack = `${voice.name} ${voice.lang}`;
      for (const rule of PREFERRED_VOICE_PATTERNS) {
        if (rule.match.test(haystack)) score += rule.bonus;
      }
      return {
        id: `${voice.name}__${voice.lang}`,
        name: voice.name,
        lang: voice.lang,
        qualityScore: score,
        voice,
      };
    })
    .sort((a, b) => b.qualityScore - a.qualityScore);
}

export function pickBestVoice(
  voices: VoiceOption[],
  preferredLang: "en-IN" | "hi-IN" | "en" = "en-IN"
): VoiceOption | null {
  if (!voices.length) return null;
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(preferredLang.toLowerCase()));
  if (exact) return exact;
  if (preferredLang === "en-IN") {
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (anyEn) return anyEn;
  }
  return voices[0];
}

export interface SpeakOptions {
  text: string;
  voice?: SpeechSynthesisVoice | null;
  lang?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
  onWordBoundary?: (charIndex: number) => void;
}

export function speakText(opts: SpeakOptions): void {
  const cleaned = cleanNarrationText(opts.text);
  if (!isSpeechSynthesisSupported() || !cleaned) {
    opts.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleaned);
  if (opts.voice) {
    utterance.voice = opts.voice;
    utterance.lang = opts.voice.lang;
  } else if (opts.lang) {
    utterance.lang = opts.lang;
  }
  utterance.rate = opts.rate ?? 1.0;
  utterance.pitch = opts.pitch ?? 1.0;

  utterance.onstart = () => opts.onStart?.();
  utterance.onend = () => opts.onEnd?.();
  utterance.onerror = () => opts.onError?.();
  utterance.onboundary = (event) => {
    if (typeof event.charIndex === "number") {
      opts.onWordBoundary?.(event.charIndex);
    }
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export type VoiceCommandAction =
  | "next"
  | "previous"
  | "play"
  | "pause"
  | "repeat"
  | "flashcards"
  | "word-rain"
  | "quiz"
  | "review";

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

export function isVoiceCommandSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function parseVoiceCommand(transcript: string): VoiceCommandAction | null {
  const t = transcript.toLowerCase().trim();
  if (/\b(next|forward|aage)\b/.test(t)) return "next";
  if (/\b(back|previous|piche)\b/.test(t)) return "previous";
  if (/\b(repeat|again|dobara)\b/.test(t)) return "repeat";
  if (/\b(pause|stop|ruko)\b/.test(t)) return "pause";
  if (/\b(play|read|listen|suno|start)\b/.test(t)) return "play";
  if (/\b(flashcard|flashcards|card|cards)\b/.test(t)) return "flashcards";
  if (/\b(word rain|rain|game)\b/.test(t)) return "word-rain";
  if (/\b(quiz|test|question)\b/.test(t)) return "quiz";
  if (/\b(review|summary|score)\b/.test(t)) return "review";
  return null;
}

export function startVoiceCommandListener(
  onCommand: (cmd: VoiceCommandAction, rawTranscript: string) => void,
  onStateChange?: (listening: boolean) => void
): () => void {
  if (!isVoiceCommandSupported()) return () => {};

  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return () => {};

  const recognition = new Ctor();
  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (ev) => {
    const lastIdx = ev.results.length - 1;
    const transcript = ev.results[lastIdx]?.[0]?.transcript || "";
    const cmd = parseVoiceCommand(transcript);
    if (cmd) {
      onCommand(cmd, transcript);
    }
  };

  recognition.onerror = () => {
    onStateChange?.(false);
  };

  recognition.onend = () => {
    onStateChange?.(false);
  };

  try {
    recognition.start();
    onStateChange?.(true);
  } catch {
    onStateChange?.(false);
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
    onStateChange?.(false);
  };
}
