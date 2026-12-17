"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Volume2,
  XCircle,
} from "lucide-react";
import type { MicroTopicPack } from "@/lib/micro-packs";
import { PackVisualPanel } from "@/components/packs/PackVisualPanel";
import {
  getRankedVoices,
  isSpeechSynthesisSupported,
  pickBestVoice,
  speakText,
  stopSpeaking,
  type VoiceOption,
} from "@/lib/voice-assistant";

type StepId = "ebook" | "flashcards" | "quiz" | "analysis";
type FontScale = "normal" | "large" | "xlarge";
const AUDIO_SPEEDS = [0.85, 1, 1.25] as const;

function triggerHaptic(pattern: number | number[] = 10) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported browsers
    }
  }
}

const STEPS: Array<{ id: StepId; number: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "ebook", number: "Step 1", label: "E-Book", icon: BookOpen },
  { id: "flashcards", number: "Step 2", label: "Flashcards", icon: Layers },
  { id: "quiz", number: "Step 3", label: "Quiz", icon: HelpCircle },
  { id: "analysis", number: "Step 4", label: "Analysis", icon: TrendingUp },
];

function HighlightedBullet({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-bold text-[#A54B22] dark:text-[#E6A63A]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
}

export function MicroPackPlayer({
  pack,
  allPacks = [],
}: {
  pack: MicroTopicPack;
  allPacks?: MicroTopicPack[];
}) {
  const [step, setStep] = useState<StepId>("ebook");

  // ── STEP 1: 9:16 MOBILE E-BOOK + OPTIONAL VOICE READ-ALOUD ──
  const [slideIdx, setSlideIdx] = useState(0);
  const [readSlides, setReadSlides] = useState<Set<string>>(() => {
    const first = pack.slides[0]?.id;
    return first ? new Set([first]) : new Set();
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<(typeof AUDIO_SPEEDS)[number]>(1);
  const [autoNext, setAutoNext] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [activeBulletIdx, setActiveBulletIdx] = useState<number | null>(null);
  const [fontScale, setFontScale] = useState<FontScale>("normal");
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("");
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [cardTouchStartX, setCardTouchStartX] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── STEP 2: FLASHCARDS ──
  const [cardQueue, setCardQueue] = useState<string[]>(() => pack.flashcards.map((c) => c.id));
  const [rememberedIds, setRememberedIds] = useState<Set<string>>(() => new Set());
  const [weakCardIds, setWeakCardIds] = useState<Set<string>>(() => new Set());
  const [answerRevealed, setAnswerRevealed] = useState(false);

  // ── STEP 3: QUIZ ──
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizCorrectIds, setQuizCorrectIds] = useState<string[]>([]);
  const [quizMissedIds, setQuizMissedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const loadVoices = () => {
      const ranked = getRankedVoices();
      setVoices(ranked);
      setSelectedVoiceId((prev) => {
        if (prev && ranked.some((v) => v.id === prev)) return prev;
        const best = pickBestVoice(ranked, "en-IN");
        return best?.id || "";
      });
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      stopSpeaking();
    };
  }, []);

  const stopAllAudio = useCallback(() => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
    stopSpeaking();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
    setActiveBulletIdx(null);
  }, []);

  // Load persisted font scale & cache pack offline for 4G dropouts
  useEffect(() => {
    try {
      const savedScale = localStorage.getItem("microgk_font_scale");
      if (savedScale === "normal" || savedScale === "large" || savedScale === "xlarge") {
        setFontScale(savedScale);
      }
      localStorage.setItem(`microgk_offline_pack_${pack.slug}`, JSON.stringify(pack));
    } catch {
      // ignore storage errors
    }
  }, [pack]);

  const cycleFontScale = () => {
    triggerHaptic(8);
    setFontScale((prev) => {
      const next: FontScale =
        prev === "normal" ? "large" : prev === "large" ? "xlarge" : "normal";
      try {
        localStorage.setItem("microgk_font_scale", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const cycleAudioSpeed = () => {
    triggerHaptic(8);
    setAudioSpeed((prev) => {
      const idx = AUDIO_SPEEDS.indexOf(prev);
      const next = AUDIO_SPEEDS[(idx + 1) % AUDIO_SPEEDS.length];
      if (audioRef.current) {
        audioRef.current.playbackRate = next;
      }
      return next;
    });
  };

  const bodyTextClass =
    fontScale === "xlarge"
      ? "text-[19px] leading-relaxed"
      : fontScale === "large"
      ? "text-[17px] leading-relaxed"
      : "text-[15px] leading-relaxed";

  useEffect(() => {
    if (step !== "ebook") {
      const raf = requestAnimationFrame(() => stopAllAudio());
      return () => cancelAnimationFrame(raf);
    }
  }, [step, stopAllAudio]);

  useEffect(() => {
    try {
      const key = `instantka_pack_progress_${pack.slug}`;
      localStorage.setItem(
        key,
        JSON.stringify({
          listened: readSlides.size,
          totalSlides: pack.slides.length,
          remembered: rememberedIds.size,
          totalCards: pack.flashcards.length,
          rainScore: 0,
          quizScore,
          totalQuiz: pack.quiz.length,
          updatedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    pack.flashcards.length,
    pack.quiz.length,
    pack.slides.length,
    pack.slug,
    quizScore,
    readSlides.size,
    rememberedIds.size,
  ]);

  const currentSlide = pack.slides[slideIdx] || pack.slides[0];
  const activeVoiceObj = useMemo(
    () => voices.find((v) => v.id === selectedVoiceId)?.voice || null,
    [voices, selectedVoiceId]
  );

  const playSlideAtIndex = useCallback(
    (idx: number, speed: number) => {
      const targetSlide = pack.slides[idx];
      if (!targetSlide) return;
      setReadSlides((prev) => new Set(prev).add(targetSlide.id));

      const handleFinished = () => {
        setIsSpeaking(false);
        setActiveBulletIdx(null);
        if (autoNext && idx < pack.slides.length - 1) {
          autoNextTimerRef.current = setTimeout(() => {
            const nextIndex = idx + 1;
            setSlideIdx(nextIndex);
            playSlideAtIndex(nextIndex, speed);
          }, 600);
        }
      };

      const bulletsCount = Math.max(1, targetSlide.bullets.length);

      if (targetSlide.audioUrl?.trim()) {
        const audio = new Audio(targetSlide.audioUrl.trim());
        audio.playbackRate = speed;
        audioRef.current = audio;
        setIsSpeaking(true);
        setActiveBulletIdx(0);

        // Sync live bullet highlight with MP3 playback progress
        audio.ontimeupdate = () => {
          if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
            const ratio = Math.min(0.999, audio.currentTime / audio.duration);
            setActiveBulletIdx(Math.floor(ratio * bulletsCount));
          }
        };

        // Wire Android / iOS lock-screen Media Session controls
        if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
          try {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: targetSlide.heading,
              artist: pack.title,
              album: "microGK 9:16 Audio",
            });
            navigator.mediaSession.setActionHandler("play", () => {
              audio.play().catch(() => {});
              setIsSpeaking(true);
            });
            navigator.mediaSession.setActionHandler("pause", () => {
              audio.pause();
              setIsSpeaking(false);
            });
            navigator.mediaSession.setActionHandler("previoustrack", () => {
              if (idx > 0) goToSlide(idx - 1);
            });
            navigator.mediaSession.setActionHandler("nexttrack", () => {
              if (idx < pack.slides.length - 1) goToSlide(idx + 1);
            });
          } catch {
            // ignore unsupported mediaSession
          }
        }

        audio.onended = handleFinished;
        audio.onerror = () => {
          setIsSpeaking(false);
          setActiveBulletIdx(null);
        };
        audio.play().catch(() => {
          setIsSpeaking(false);
          setActiveBulletIdx(null);
        });
        return;
      }

      const scriptLen = Math.max(1, targetSlide.narrationScript.length);
      speakText({
        text: targetSlide.narrationScript,
        voice: activeVoiceObj,
        lang: "en-IN",
        rate: speed,
        onStart: () => {
          setIsSpeaking(true);
          setActiveBulletIdx(0);
        },
        onWordBoundary: (charIndex) => {
          const ratio = Math.min(0.999, charIndex / scriptLen);
          setActiveBulletIdx(Math.floor(ratio * bulletsCount));
        },
        onEnd: handleFinished,
        onError: () => {
          setIsSpeaking(false);
          setActiveBulletIdx(null);
        },
      });
    },
    [activeVoiceObj, autoNext, pack.slides]
  );

  const goToSlide = (nextIdx: number) => {
    triggerHaptic(10);
    stopAllAudio();
    const clamped = Math.max(0, Math.min(pack.slides.length - 1, nextIdx));
    setSlideIdx(clamped);
    const target = pack.slides[clamped];
    if (target) {
      setReadSlides((prev) => new Set(prev).add(target.id));
    }
  };

  const toggleSlideAudio = () => {
    triggerHaptic(10);
    if (!currentSlide) return;
    if (isSpeaking) {
      stopAllAudio();
      return;
    }
    playSlideAtIndex(slideIdx, audioSpeed);
  };

  // Flashcard handlers
  const activeCardId = cardQueue[0];
  const activeCard = useMemo(
    () => pack.flashcards.find((c) => c.id === activeCardId) || null,
    [pack.flashcards, activeCardId]
  );

  const handleRemembered = () => {
    if (!activeCard) return;
    triggerHaptic(12);
    setRememberedIds((prev) => new Set(prev).add(activeCard.id));
    setCardQueue((q) => q.slice(1));
    setAnswerRevealed(false);
  };

  const handleWeakCard = () => {
    if (!activeCard) return;
    triggerHaptic([15, 30, 15]);
    setWeakCardIds((prev) => new Set(prev).add(activeCard.id));
    setCardQueue((q) => [...q.slice(1), activeCard.id]);
    setAnswerRevealed(false);
  };

  const resetFlashcards = () => {
    setCardQueue(pack.flashcards.map((c) => c.id));
    setRememberedIds(new Set());
    setWeakCardIds(new Set());
    setAnswerRevealed(false);
  };

  // Quiz handlers
  const currentQuiz = pack.quiz[quizIdx];

  const handleQuizSelect = (optIdx: number) => {
    if (quizSelected !== null || !currentQuiz) return;
    setQuizSelected(optIdx);
    if (optIdx === currentQuiz.correctIndex) {
      triggerHaptic(12);
      setQuizScore((s) => s + 1);
      setQuizCorrectIds((prev) => (prev.includes(currentQuiz.id) ? prev : [...prev, currentQuiz.id]));
    } else {
      triggerHaptic([15, 30, 15]);
      setQuizMissedIds((prev) => (prev.includes(currentQuiz.id) ? prev : [...prev, currentQuiz.id]));
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx < pack.quiz.length - 1) {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    } else {
      setQuizFinished(true);
      setStep("analysis");
    }
  };

  const resetQuiz = () => {
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizCorrectIds([]);
    setQuizMissedIds([]);
  };

  const nextPack = useMemo(() => {
    const idx = allPacks.findIndex((p) => p.slug === pack.slug);
    if (idx >= 0 && idx < allPacks.length - 1) return allPacks[idx + 1];
    return null;
  }, [allPacks, pack.slug]);

  const cardDisplayNumber = Math.min(pack.flashcards.length, rememberedIds.size + 1);

  // Strong vs Weak areas breakdown for Analysis step
  const strongCards = pack.flashcards.filter(
    (c) => rememberedIds.has(c.id) && !weakCardIds.has(c.id)
  );
  const weakCards = pack.flashcards.filter((c) => weakCardIds.has(c.id));
  const strongQuizItems = pack.quiz.filter((q) => quizCorrectIds.includes(q.id));
  const weakQuizItems = pack.quiz.filter((q) => quizMissedIds.includes(q.id));

  const quizAccuracyPct =
    pack.quiz.length > 0 ? Math.round((quizScore / pack.quiz.length) * 100) : 0;

  return (
    <div className="w-full space-y-5">
      {/* TOP COMPACT PACK HEADER */}
      <header className="rounded-[24px] sm:rounded-[28px] bg-gradient-to-r from-[#14382C] via-[#1B4A3A] to-[#A54B22] text-white p-4 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-2.5 py-0.5 text-[11px] font-extrabold">
                {pack.subject}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-[#F6F0E3]/90 truncate">
                {pack.breadcrumb}
              </span>
            </div>
            <h1 className="font-serif text-xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
              {pack.title}
            </h1>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-3.5 py-2 text-left sm:text-right shrink-0">
            <p className="text-xs font-extrabold text-[#E6A63A]">
              9:16 Mobile E-Book · ~{pack.estimatedMinutes}m
            </p>
            <p className="text-[11px] text-[#F6F0E3]/85 font-medium">
              {pack.slides.length} pages · {pack.flashcards.length} cards · {pack.quiz.length} quiz
            </p>
          </div>
        </div>
      </header>

      {/* 4-STEP SIMPLE NAVIGATION BAR */}
      <nav className="rounded-[20px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-1.5 sm:p-2 shadow-xs">
        <div className="grid grid-cols-4 gap-1 sm:gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`rounded-xl px-2 py-2.5 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  active
                    ? "bg-[#14382C] dark:bg-[#A54B22] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-[#ECE4D0] dark:hover:bg-white/5"
                }`}
              >
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold leading-none ${
                    active ? "text-[#E6A63A]" : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden sm:inline">{s.number}</span>
                </span>
                <span className="text-xs sm:text-sm font-bold truncate mt-0.5">{s.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ══════════════════ STEP 1: 9:16 MOBILE-FIRST E-BOOK ══════════════════ */}
      {step === "ebook" && currentSlide && (
        <div className="flex flex-col items-center">
          <div
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const diff = touchStartX - e.changedTouches[0].clientX;
              if (diff > 45 && slideIdx < pack.slides.length - 1) goToSlide(slideIdx + 1);
              if (diff < -45 && slideIdx > 0) goToSlide(slideIdx - 1);
              setTouchStartX(null);
            }}
            className="w-full max-w-[430px] sm:aspect-[9/16] min-h-[600px] rounded-[30px] bg-white dark:bg-[#142620] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_24px_60px_-15px_rgba(20,56,44,0.18)] p-5 sm:p-6 flex flex-col justify-between gap-4 select-none"
          >
            {/* Top E-Book Page Bar */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] px-3 py-1 text-[11px] font-extrabold">
                  <BookOpen className="h-3.5 w-3.5" />
                  Page {slideIdx + 1} of {pack.slides.length}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={cycleFontScale}
                    aria-label="Adjust reading text size"
                    className="h-8 px-2.5 rounded-full bg-[#ECE4D0] dark:bg-white/10 text-[#14382C] dark:text-slate-200 text-[11px] font-extrabold cursor-pointer"
                  >
                    {fontScale === "normal" ? "Aa" : fontScale === "large" ? "Aa+" : "Aa++"}
                  </button>
                  <button
                    type="button"
                    onClick={toggleSlideAudio}
                    className={`h-8 inline-flex items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors cursor-pointer ${
                      isSpeaking
                        ? "bg-[#A54B22] text-white"
                        : "bg-[#ECE4D0] dark:bg-white/10 text-[#14382C] dark:text-slate-200 hover:bg-[#14382C] hover:text-white"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Pause className="h-3 w-3 fill-current" /> Pause
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3" /> Listen
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Hands-Free Audio Controls Bar (Speed + Auto-Next) */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.05] border border-[#14382C]/10 px-3 py-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleSlideAudio}
                    aria-label={isSpeaking ? "Pause narration" : "Play narration"}
                    className="h-7 w-7 rounded-full bg-[#14382C] text-[#F6F0E3] flex items-center justify-center cursor-pointer"
                  >
                    {isSpeaking ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    )}
                  </button>
                  <span className="text-[11px] font-semibold text-[#14382C]/75 dark:text-slate-300">
                    Hands-Free
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={cycleAudioSpeed}
                    className="h-7 px-2.5 rounded-full bg-white dark:bg-white/10 border border-[#14382C]/15 text-[11px] font-bold text-[#14382C] dark:text-white cursor-pointer"
                  >
                    {audioSpeed}x
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setShowScript((s) => !s);
                    }}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      showScript
                        ? "bg-[#A54B22] text-[#F6F0E3]"
                        : "bg-white dark:bg-white/10 border border-[#14382C]/15 text-[#14382C]/70 dark:text-slate-300"
                    }`}
                  >
                    Script
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setAutoNext((v) => !v);
                    }}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      autoNext
                        ? "bg-[#14382C] text-[#E6A63A]"
                        : "bg-white dark:bg-white/10 border border-[#14382C]/15 text-[#14382C]/70 dark:text-slate-300"
                    }`}
                  >
                    Auto {autoNext ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              {showScript && currentSlide.narrationScript && (
                <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.05] border border-[#14382C]/10 px-3.5 py-2.5 text-xs text-[#14382C]/80 dark:text-slate-300 leading-relaxed">
                  {currentSlide.narrationScript}
                </div>
              )}

              <div className="h-1.5 rounded-full bg-[#ECE4D0] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#14382C] to-[#A54B22] transition-all duration-300"
                  style={{
                    width: `${Math.round(((slideIdx + 1) / Math.max(1, pack.slides.length)) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Middle Visual + E-Book Content */}
            <div className="flex-1 flex flex-col justify-center gap-4 overflow-y-auto py-1">
              {(currentSlide.visualImageUrl || currentSlide.visualType === "indus-map") && (
                <div className="rounded-2xl overflow-hidden shrink-0">
                  <PackVisualPanel
                    visualType={currentSlide.visualType}
                    imageUrl={currentSlide.visualImageUrl}
                    highlightKey={currentSlide.visualHighlightKey}
                    caption={currentSlide.visualCaption}
                    title={currentSlide.heading}
                  />
                </div>
              )}

              {currentSlide.visualType === "concept-card" && currentSlide.visualCaption && (
                <div className="rounded-2xl bg-gradient-to-r from-[#14382C] to-[#A54B22] px-4 py-3 text-white flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wide text-[#E6A63A]">
                    KEY TIMELINE
                  </span>
                  <span className="text-xs font-bold text-white/95 text-right">
                    {currentSlide.visualCaption}
                  </span>
                </div>
              )}

              <div className="space-y-3">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#14382C] dark:text-white leading-snug">
                  {currentSlide.heading}
                </h2>

                <ul className={`space-y-2.5 ${bodyTextClass} text-slate-700 dark:text-slate-200`}>
                  {currentSlide.bullets.map((b, i) => {
                    const isActiveBullet = isSpeaking && activeBulletIdx === i;
                    return (
                      <li
                        key={i}
                        className={`flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 border transition-colors ${
                          isActiveBullet
                            ? "bg-[#E6A63A]/20 border-[#A54B22]/45 shadow-xs"
                            : "bg-[#F6F0E3] dark:bg-white/[0.04] border-black/[0.04] dark:border-white/[0.06]"
                        }`}
                      >
                        <span
                          className={`mt-2 h-2 w-2 rounded-full shrink-0 transition-transform ${
                            isActiveBullet ? "bg-[#14382C] scale-125" : "bg-[#A54B22]"
                          }`}
                        />
                        <HighlightedBullet text={b} />
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Bottom 9:16 Page Controls */}
            <div className="space-y-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center justify-center gap-1.5">
                {pack.slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(i)}
                    aria-label={`Page ${i + 1}`}
                    className="h-2 rounded-full transition-all cursor-pointer"
                    style={{
                      width: i === slideIdx ? 22 : 8,
                      backgroundColor:
                        i === slideIdx
                          ? "#A54B22"
                          : readSlides.has(s.id)
                          ? "#10B981"
                          : "rgba(148,163,184,0.35)",
                    }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={slideIdx === 0}
                  onClick={() => goToSlide(slideIdx - 1)}
                  className="h-11 rounded-2xl bg-[#ECE4D0] dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 disabled:opacity-35 text-sm font-bold text-[#14382C] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>

                {slideIdx < pack.slides.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToSlide(slideIdx + 1)}
                    className="h-11 rounded-2xl bg-[#14382C] hover:bg-[#A54B22] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    Next Page <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setStep("flashcards");
                    }}
                    className="h-11 rounded-2xl bg-[#A54B22] hover:bg-[#8C3E1B] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    Flashcards <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ STEP 2: FLASHCARDS ══════════════════ */}
      {step === "flashcards" && (
        <div className="mx-auto max-w-[460px] space-y-4">
          <div
            onTouchStart={(e) => setCardTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (cardTouchStartX === null || !answerRevealed) return;
              const diff = cardTouchStartX - e.changedTouches[0].clientX;
              if (diff > 55) handleWeakCard();
              if (diff < -55) handleRemembered();
              setCardTouchStartX(null);
            }}
            className="min-h-[460px] rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-6"
          >
            {activeCard ? (
              <>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-2">
                        Card {cardDisplayNumber} of {pack.flashcards.length}
                        {activeCard.tag && (
                          <span className="px-2 py-0.5 rounded-full bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] text-[10px] font-bold">
                            {activeCard.tag}
                          </span>
                        )}
                      </span>
                      <span>{cardQueue.length} left</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#ECE4D0] dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#14382C] to-[#A54B22] transition-all duration-300"
                        style={{
                          width: `${Math.max(
                            6,
                            Math.round((rememberedIds.size / Math.max(1, pack.flashcards.length)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#14382C] dark:text-white leading-snug pt-2">
                    {activeCard.question}
                  </h2>

                  {answerRevealed && (
                    <div className="space-y-3 pt-1">
                      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 p-4">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                            Answer
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakText({
                                text: `${activeCard.answer}. ${activeCard.memoryTrick || ""}`,
                                voice: activeVoiceObj,
                                rate: 1.0,
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" /> Listen
                          </button>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                          {activeCard.answer}
                        </p>
                      </div>

                      {activeCard.memoryTrick && (
                        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/30 p-3.5">
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
                            Memory Trick
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                            {activeCard.memoryTrick}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 space-y-3">
                  {!answerRevealed ? (
                    <button
                      type="button"
                      onClick={() => setAnswerRevealed(true)}
                      className="w-full h-12 rounded-2xl bg-[#14382C] hover:bg-[#A54B22] text-white font-bold text-sm shadow-xs transition-colors cursor-pointer"
                    >
                      Tap to Show Answer
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleWeakCard}
                        className="h-12 rounded-2xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 border border-rose-200 dark:border-rose-400/30 text-rose-700 dark:text-rose-200 font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" /> Weak (Retry)
                      </button>
                      <button
                        type="button"
                        onClick={handleRemembered}
                        className="h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Got It!
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="my-auto text-center space-y-4 py-6">
                <span className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#14382C] dark:text-white">
                  All Flashcards Complete!
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  You completed all {pack.flashcards.length} cards in this micro-topic.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetFlashcards}
                    className="w-full sm:w-auto h-11 px-5 rounded-xl bg-[#ECE4D0] dark:bg-white/10 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" /> Practice Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("quiz")}
                    className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#A54B22] hover:bg-[#8C3E1B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Start Quiz <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-500">
            <span>
              {rememberedIds.size} / {pack.flashcards.length} mastered
            </span>
            <button
              type="button"
              onClick={() => setStep("quiz")}
              className="text-[#A54B22] dark:text-[#E6A63A] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Skip to Quiz <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════ STEP 3: QUIZ ══════════════════ */}
      {step === "quiz" && currentQuiz && (
        <div className="mx-auto max-w-[600px] rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-500">
              <span>
                Question {quizIdx + 1} of {pack.quiz.length}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] font-bold">
                Score: {quizScore} / {pack.quiz.length}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#ECE4D0] dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#14382C] to-[#A54B22] transition-all duration-300"
                style={{
                  width: `${Math.round(((quizIdx + 1) / Math.max(1, pack.quiz.length)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#14382C] dark:text-white leading-snug">
            {currentQuiz.question}
          </h2>

          <div className="space-y-2.5">
            {currentQuiz.options.map((opt, i) => {
              const isSelected = quizSelected === i;
              const isCorrect = i === currentQuiz.correctIndex;
              const letter = String.fromCharCode(65 + i);
              let cls =
                "bg-[#F6F0E3] dark:bg-white/[0.03] border-slate-200 dark:border-white/15 hover:border-[#A54B22] text-slate-800 dark:text-white";
              if (quizSelected !== null) {
                if (isCorrect) {
                  cls =
                    "bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-200";
                } else if (isSelected) {
                  cls =
                    "bg-rose-50 dark:bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-200";
                } else {
                  cls =
                    "bg-[#F6F0E3] dark:bg-white/[0.02] border-slate-200/60 dark:border-white/10 text-slate-400";
                }
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={quizSelected !== null}
                  onClick={() => handleQuizSelect(i)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border font-semibold text-sm sm:text-base flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-7 w-7 rounded-lg bg-white dark:bg-white/10 border border-black/[0.06] dark:border-white/10 text-xs font-extrabold flex items-center justify-center shrink-0">
                      {letter}
                    </span>
                    <span className="min-w-0">{opt}</span>
                  </span>
                  {quizSelected !== null && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  )}
                  {quizSelected !== null && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {quizSelected !== null && (
            <div className="space-y-4 pt-1">
              {currentQuiz.explanation && (
                <div className="rounded-2xl bg-[#ECE4D0] dark:bg-[#A54B22]/10 border-l-[3px] border-[#A54B22] p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {currentQuiz.explanation}
                </div>
              )}
              <button
                type="button"
                onClick={handleNextQuiz}
                className="w-full h-12 rounded-2xl bg-[#14382C] hover:bg-[#A54B22] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {quizIdx < pack.quiz.length - 1 ? "Next Question" : "See Strong & Weak Analysis"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════ STEP 4: STRONG & WEAK AREAS ANALYSIS ══════════════════ */}
      {step === "analysis" && (
        <div className="mx-auto max-w-4xl space-y-5">
          {/* Summary KPI Banner */}
          <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
                  <Sparkles className="h-3.5 w-3.5" /> Performance Analysis
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14382C] dark:text-white mt-1">
                  Your Strong &amp; Weak Areas
                </h2>
              </div>
              {nextPack && (
                <Link
                  href={`/packs/${nextPack.slug}`}
                  className="h-11 px-5 rounded-xl bg-[#14382C] hover:bg-[#A54B22] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  Next Pack <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 space-y-1">
                <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#A54B22]" /> E-Book
                </p>
                <p className="text-2xl font-black text-[#14382C] dark:text-white">
                  {readSlides.size}/{pack.slides.length}
                </p>
                <p className="text-[11px] text-slate-500">pages read</p>
              </div>

              <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 space-y-1">
                <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-emerald-500" /> Flashcards
                </p>
                <p className="text-2xl font-black text-[#14382C] dark:text-white">
                  {rememberedIds.size}/{pack.flashcards.length}
                </p>
                <p className="text-[11px] text-slate-500">mastered</p>
              </div>

              <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 space-y-1">
                <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-[#A54B22]" /> Quiz Score
                </p>
                <p className="text-2xl font-black text-[#14382C] dark:text-white">
                  {quizScore}/{pack.quiz.length}
                </p>
                <p className="text-[11px] text-slate-500">{quizAccuracyPct}% accuracy</p>
              </div>

              <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 space-y-1">
                <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-500" /> Weak Items
                </p>
                <p className="text-2xl font-black text-[#14382C] dark:text-white">
                  {weakCards.length + weakQuizItems.length}
                </p>
                <p className="text-[11px] text-slate-500">to revise again</p>
              </div>
            </div>
          </div>

          {/* 2-Column Strong vs Weak Areas Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* STRONG AREAS */}
            <div className="rounded-[26px] bg-white dark:bg-[#142620] border border-emerald-200 dark:border-emerald-500/25 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Strong Areas
                </span>
                <span className="rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-bold">
                  {strongCards.length + strongQuizItems.length} mastered
                </span>
              </div>

              {strongCards.length === 0 && strongQuizItems.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Complete the Flashcards and Quiz to see your strong areas here.
                </p>
              ) : (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {strongCards.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 p-3 border border-emerald-100 dark:border-emerald-500/15"
                    >
                      {c.tag && (
                        <span className="text-[10px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300 block mb-0.5">
                          {c.tag}
                        </span>
                      )}
                      <p className="font-semibold">{c.question}</p>
                    </li>
                  ))}
                  {strongQuizItems.map((q) => (
                    <li
                      key={q.id}
                      className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 p-3 border border-emerald-100 dark:border-emerald-500/15"
                    >
                      <p className="font-semibold">{q.question}</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-bold mt-1">
                        ✓ {q.options[q.correctIndex]}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* WEAK AREAS */}
            <div className="rounded-[26px] bg-white dark:bg-[#142620] border border-rose-200 dark:border-rose-500/25 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-rose-600 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4" /> Weak Areas to Revise
                </span>
                <span className="rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 px-2.5 py-0.5 text-xs font-bold">
                  {weakCards.length + weakQuizItems.length} needs focus
                </span>
              </div>

              {weakCards.length === 0 && weakQuizItems.length === 0 ? (
                <p className="text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 font-semibold">
                  Zero weak areas detected so far! Great job!
                </p>
              ) : (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {weakCards.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 p-3 border border-rose-100 dark:border-rose-500/15 space-y-1"
                    >
                      <p className="font-semibold">{c.question}</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                        Answer: {c.answer}
                      </p>
                    </li>
                  ))}
                  {weakQuizItems.map((q) => (
                    <li
                      key={q.id}
                      className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 p-3 border border-rose-100 dark:border-rose-500/15 space-y-1"
                    >
                      <p className="font-semibold">{q.question}</p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">
                        Correct: {q.options[q.correctIndex]}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Bottom Quick Revision Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStep("ebook")}
              className="h-10 px-4 rounded-xl bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#A54B22]" /> Re-read 9:16 E-Book
            </button>
            <button
              type="button"
              onClick={() => {
                resetFlashcards();
                setStep("flashcards");
              }}
              className="h-10 px-4 rounded-xl bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-emerald-600" /> Redo Flashcards
            </button>
            <button
              type="button"
              onClick={() => {
                resetQuiz();
                setStep("quiz");
              }}
              className="h-10 px-4 rounded-xl bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-[#A54B22]" /> Retake Quiz
            </button>
            <Link
              href="/packs"
              className="ml-auto text-xs sm:text-sm font-bold text-[#A54B22] hover:underline"
            >
              Browse All Micro-Topic Packs →
            </Link>
          </div>
        </div>
      )}

      {pack.footnote && (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-1 text-center">
          {pack.footnote}
        </p>
      )}
    </div>
  );
}
