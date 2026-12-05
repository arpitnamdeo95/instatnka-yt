"use client";

import React, { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface SpeakButtonProps {
  text: string;
  lang?: "en" | "hi" | "ml";
  className?: string;
}

export function SpeakButton({ text, lang = "en", className = "" }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "ml" ? "ml-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={speaking ? "Stop audio" : "Read aloud"}
      className={`inline-flex items-center gap-1.5 rounded-full border border-peacock/30 bg-peacock/10 px-3 py-1 text-xs font-semibold text-peacock hover:bg-peacock/20 transition-colors cursor-pointer ${className}`}
    >
      {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{speaking ? "Stop" : "Listen"}</span>
    </button>
  );
}
