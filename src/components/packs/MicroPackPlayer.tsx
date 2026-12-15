"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Flame,
  Heart,
  HelpCircle,
  Layers,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
  Trophy,
} from "lucide-react";
import type { MicroTopicPack, MicroWordRainItem } from "@/lib/micro-packs";
import { PackVisualPanel } from "@/components/packs/PackVisualPanel";
import {
  getRankedVoices,
  isSpeechSynthesisSupported,
  isVoiceCommandSupported,
  pickBestVoice,
  speakText,
  startVoiceCommandListener,
  stopSpeaking,
  type VoiceCommandAction,
  type VoiceOption,
} from "@/lib/voice-assistant";

type StepId = "listen" | "flashcards" | "word-rain" | "quiz" | "review";

const STEPS: Array<{ id: StepId; number: string; label: string }> = [
  { id: "listen", number: "Step 1", label: "Listen" },
  { id: "flashcards", number: "Step 2", label: "Flashcards" },
  { id: "word-rain", number: "Step 3", label: "Word Rain" },
  { id: "quiz", number: "Step 4", label: "Quiz" },
  { id: "review", number: "Step 5", label: "Review" },
];

/** Renders **highlighted** segments inside bullet strings using the pack's accent color */
function HighlightedBullet({ text, accentColor }: { text: string; accentColor: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} style={{ color: accentColor }} className="font-bold">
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
  embedded = false,
}: {
  pack: MicroTopicPack;
  allPacks?: MicroTopicPack[];
  embedded?: boolean;
}) {
  const accent = pack.accentColor || "#F21368";
  const [step, setStep] = useState<StepId>("listen");

  // ── STEP 1: LISTEN & FREE VOICE ASSISTANT STATE ──
  const [slideIdx, setSlideIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [scriptLang, setScriptLang] = useState<"en" | "hi">("en");
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [spokenCharIdx, setSpokenCharIdx] = useState<number>(0);
  const [micActive, setMicActive] = useState<boolean>(false);
  const [lastVoiceCmd, setLastVoiceCmd] = useState<string>("");
  const [listenedSlides, setListenedSlides] = useState<Set<string>>(() => new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);

  // ── STEP 2: FLASHCARDS STATE ──
  const [cardQueue, setCardQueue] = useState<string[]>(() => pack.flashcards.map((c) => c.id));
  const [rememberedIds, setRememberedIds] = useState<Set<string>>(() => new Set());
  const [missedCardIds, setMissedCardIds] = useState<Set<string>>(() => new Set());
  const [answerRevealed, setAnswerRevealed] = useState(false);

  // ── STEP 3: WORD RAIN STATE ──
  const rainItems: MicroWordRainItem[] = useMemo(() => {
    if (pack.wordRain.length > 0) return pack.wordRain;
    // Graceful auto-derivation from flashcards if admin left wordRain empty
    return pack.flashcards.slice(0, 6).map((fc, idx, arr) => {
      const distractors = arr
        .filter((x) => x.id !== fc.id)
        .slice(0, 2)
        .map((x) => x.answer.slice(0, 36));
      const opts = [fc.answer.slice(0, 36), ...distractors];
      return {
        id: `auto-wr-${idx}`,
        prompt: fc.question.slice(0, 48),
        options: opts.length >= 2 ? opts : [fc.answer, "None of these"],
        correctIndex: 0,
        hint: fc.memoryTrick,
      };
    });
  }, [pack.wordRain, pack.flashcards]);

  const [rainIdx, setRainIdx] = useState(0);
  const [rainDropY, setRainDropY] = useState(0);
  const [rainScore, setRainScore] = useState(0);
  const [rainStreak, setRainStreak] = useState(0);
  const [rainBestStreak, setRainBestStreak] = useState(0);
  const [rainLives, setRainLives] = useState(3);
  const [rainSpeed, setRainSpeed] = useState<"calm" | "normal" | "rush">("normal");
  const [rainPaused, setRainPaused] = useState(false);
  const [rainFinished, setRainFinished] = useState(false);
  const [rainVoiceOn, setRainVoiceOn] = useState(true);
  const [rainFeedback, setRainFeedback] = useState<"hit" | "miss" | null>(null);
  const [rainMissed, setRainMissed] = useState<MicroWordRainItem[]>([]);

  // ── STEP 4: QUIZ STATE ──
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizMissedIds, setQuizMissedIds] = useState<string[]>([]);

  // Load ranked browser voices cleanly
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const loadVoices = () => {
      const ranked = getRankedVoices();
      setVoices(ranked);
      setSelectedVoiceId((prev) => {
        if (prev && ranked.some((v) => v.id === prev)) return prev;
        const best = pickBestVoice(ranked, scriptLang === "hi" ? "hi-IN" : "en-IN");
        return best?.id || "";
      });
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      stopSpeaking();
    };
  }, [scriptLang]);

  // Stop external speech/audio when leaving Listen step
  useEffect(() => {
    if (step !== "listen") {
      stopSpeaking();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const raf = requestAnimationFrame(() => setIsSpeaking(false));
      return () => cancelAnimationFrame(raf);
    }
  }, [step]);

  // Save pack progress to localStorage
  useEffect(() => {
    try {
      const key = `instantka_pack_progress_${pack.slug}`;
      localStorage.setItem(
        key,
        JSON.stringify({
          listened: listenedSlides.size,
          totalSlides: pack.slides.length,
          remembered: rememberedIds.size,
          totalCards: pack.flashcards.length,
          rainScore,
          quizScore,
          totalQuiz: pack.quiz.length,
          updatedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    listenedSlides.size,
    pack.flashcards.length,
    pack.quiz.length,
    pack.slides.length,
    pack.slug,
    quizScore,
    rainScore,
    rememberedIds.size,
  ]);

  const currentSlide = pack.slides[slideIdx] || pack.slides[0];
  const activeVoiceObj = useMemo(
    () => voices.find((v) => v.id === selectedVoiceId)?.voice || null,
    [voices, selectedVoiceId]
  );

  const activeScript = useMemo(() => {
    if (!currentSlide) return "";
    if (scriptLang === "hi" && currentSlide.narrationScriptHi?.trim()) {
      return currentSlide.narrationScriptHi;
    }
    return currentSlide.narrationScript;
  }, [currentSlide, scriptLang]);

  const stopAllAudio = useCallback(() => {
    stopSpeaking();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
    setSpokenCharIdx(0);
  }, []);

  const playSlideAudio = useCallback(
    (targetIdx = slideIdx) => {
      const slide = pack.slides[targetIdx];
      if (!slide) return;
      stopAllAudio();

      setListenedSlides((prev) => new Set(prev).add(slide.id));

      // If admin attached a custom recorded audio URL, play that
      if (slide.audioUrl?.trim()) {
        const audio = new Audio(slide.audioUrl.trim());
        audio.playbackRate = speechRate;
        audioRef.current = audio;
        setIsSpeaking(true);
        audio.onended = () => {
          setIsSpeaking(false);
          if (autoAdvance && targetIdx < pack.slides.length - 1) {
            setSlideIdx(targetIdx + 1);
          }
        };
        audio.onerror = () => setIsSpeaking(false);
        audio.play().catch(() => setIsSpeaking(false));
        return;
      }

      // Otherwise use our 100% Free High-Quality Browser Voice Assistant
      const textToRead =
        scriptLang === "hi" && slide.narrationScriptHi?.trim()
          ? slide.narrationScriptHi
          : slide.narrationScript;

      speakText({
        text: textToRead,
        voice: activeVoiceObj,
        lang: scriptLang === "hi" ? "hi-IN" : "en-IN",
        rate: speechRate,
        onStart: () => {
          setIsSpeaking(true);
          setSpokenCharIdx(0);
        },
        onWordBoundary: (ci) => setSpokenCharIdx(ci),
        onEnd: () => {
          setIsSpeaking(false);
          setSpokenCharIdx(0);
          if (autoAdvance && targetIdx < pack.slides.length - 1) {
            setSlideIdx(targetIdx + 1);
          }
        },
        onError: () => setIsSpeaking(false),
      });
    },
    [activeVoiceObj, autoAdvance, pack.slides, scriptLang, slideIdx, speechRate, stopAllAudio]
  );

  // Hands-free voice command handler
  const handleVoiceCommand = useCallback(
    (cmd: VoiceCommandAction, raw: string) => {
      setLastVoiceCmd(`"${raw}" → ${cmd}`);
      if (cmd === "next") {
        stopAllAudio();
        setSlideIdx((i) => Math.min(pack.slides.length - 1, i + 1));
      } else if (cmd === "previous") {
        stopAllAudio();
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (cmd === "pause") {
        stopAllAudio();
      } else if (cmd === "play" || cmd === "repeat") {
        playSlideAudio(slideIdx);
      } else if (cmd === "flashcards") {
        setStep("flashcards");
      } else if (cmd === "word-rain") {
        setStep("word-rain");
      } else if (cmd === "quiz") {
        setStep("quiz");
      } else if (cmd === "review") {
        setStep("review");
      }
    },
    [pack.slides.length, playSlideAudio, slideIdx, stopAllAudio]
  );

  const toggleVoiceCommands = () => {
    if (micActive) {
      stopMicRef.current?.();
      stopMicRef.current = null;
      setMicActive(false);
    } else {
      stopMicRef.current = startVoiceCommandListener(handleVoiceCommand, (active) =>
        setMicActive(active)
      );
    }
  };

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
    };
  }, []);

  // ── FLASHCARD HANDLERS ──
  const activeCardId = cardQueue[0];
  const activeCard = useMemo(
    () => pack.flashcards.find((c) => c.id === activeCardId) || null,
    [pack.flashcards, activeCardId]
  );

  const handleRemembered = () => {
    if (!activeCard) return;
    setRememberedIds((prev) => new Set(prev).add(activeCard.id));
    setCardQueue((q) => q.slice(1));
    setAnswerRevealed(false);
    stopSpeaking();
  };

  const handleForgotCard = () => {
    if (!activeCard) return;
    setMissedCardIds((prev) => new Set(prev).add(activeCard.id));
    // Re-queue missed card at the end so the student masters every single card
    setCardQueue((q) => [...q.slice(1), activeCard.id]);
    setAnswerRevealed(false);
    stopSpeaking();
  };

  const resetFlashcards = () => {
    setCardQueue(pack.flashcards.map((c) => c.id));
    setRememberedIds(new Set());
    setMissedCardIds(new Set());
    setAnswerRevealed(false);
  };

  // ── WORD RAIN ENGINE ──
  const currentRainItem = rainItems[rainIdx];

  useEffect(() => {
    if (step !== "word-rain" || rainPaused || rainFinished || !currentRainItem) return;
    const intervalMs = rainSpeed === "calm" ? 130 : rainSpeed === "rush" ? 55 : 85;
    const timer = setInterval(() => {
      setRainDropY((y) => {
        if (y >= 86) {
          // Missed the falling word!
          setRainFeedback("miss");
          setRainStreak(0);
          setRainMissed((prev) =>
            prev.some((x) => x.id === currentRainItem.id) ? prev : [...prev, currentRainItem]
          );
          setRainLives((lives) => {
            const nextLives = lives - 1;
            if (nextLives <= 0) {
              setRainFinished(true);
            }
            return nextLives;
          });
          if (rainIdx < rainItems.length - 1) {
            setRainIdx((i) => i + 1);
            return 0;
          }
          setRainFinished(true);
          return 86;
        }
        return y + 2;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [step, rainPaused, rainFinished, rainSpeed, rainIdx, rainItems.length, currentRainItem]);

  useEffect(() => {
    if (!rainFeedback) return;
    const t = setTimeout(() => setRainFeedback(null), 450);
    return () => clearTimeout(t);
  }, [rainFeedback]);

  // Optionally pronounce each new falling word in Word Rain
  useEffect(() => {
    if (step === "word-rain" && rainVoiceOn && !rainPaused && !rainFinished && currentRainItem) {
      speakText({
        text: currentRainItem.prompt,
        voice: activeVoiceObj,
        rate: 1.08,
      });
    }
  }, [step, rainIdx, rainVoiceOn, rainPaused, rainFinished, currentRainItem, activeVoiceObj]);

  const handleRainPick = (optIdx: number) => {
    if (!currentRainItem || rainFinished) return;
    if (optIdx === currentRainItem.correctIndex) {
      const nextStreak = rainStreak + 1;
      const multiplier = nextStreak >= 3 ? 2 : 1;
      setRainScore((s) => s + 10 * multiplier);
      setRainStreak(nextStreak);
      setRainBestStreak((b) => Math.max(b, nextStreak));
      setRainFeedback("hit");
    } else {
      setRainStreak(0);
      setRainFeedback("miss");
      setRainMissed((prev) =>
        prev.some((x) => x.id === currentRainItem.id) ? prev : [...prev, currentRainItem]
      );
      setRainLives((lives) => {
        const nextLives = lives - 1;
        if (nextLives <= 0) setRainFinished(true);
        return nextLives;
      });
    }

    if (rainIdx < rainItems.length - 1) {
      setRainIdx((i) => i + 1);
      setRainDropY(0);
    } else {
      setRainFinished(true);
    }
  };

  const resetWordRain = () => {
    setRainIdx(0);
    setRainDropY(0);
    setRainScore(0);
    setRainStreak(0);
    setRainLives(3);
    setRainPaused(false);
    setRainFinished(false);
    setRainMissed([]);
    setRainFeedback(null);
  };

  // ── QUIZ HANDLERS ──
  const currentQuiz = pack.quiz[quizIdx];

  const handleQuizSelect = (optIdx: number) => {
    if (quizSelected !== null || !currentQuiz) return;
    setQuizSelected(optIdx);
    if (optIdx === currentQuiz.correctIndex) {
      setQuizScore((s) => s + 1);
    } else {
      setQuizMissedIds((prev) => (prev.includes(currentQuiz.id) ? prev : [...prev, currentQuiz.id]));
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx < pack.quiz.length - 1) {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    } else {
      setQuizFinished(true);
      setStep("review");
    }
  };

  const resetQuiz = () => {
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizMissedIds([]);
  };

  const nextPack = useMemo(() => {
    const idx = allPacks.findIndex((p) => p.slug === pack.slug);
    if (idx >= 0 && idx < allPacks.length - 1) return allPacks[idx + 1];
    return null;
  }, [allPacks, pack.slug]);

  const cardDisplayNumber = Math.min(
    pack.flashcards.length,
    rememberedIds.size + 1
  );

  return (
    <div
      className={`${
        embedded
          ? "rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
          : "min-h-screen"
      } bg-[#140D15] text-white flex flex-col`}
    >
      {/* TOP MAGENTA BRAND BANNER (matches prototype screenshot) */}
      <header style={{ backgroundColor: accent }} className="w-full px-5 sm:px-8 py-5 sm:py-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              {!embedded && (
                <Link
                  href="/packs"
                  className="inline-flex items-center gap-1 rounded-full bg-black/20 hover:bg-black/30 px-2.5 py-1 text-xs font-bold text-white/95 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Packs
                </Link>
              )}
              <span className="text-2xl sm:text-[28px] font-black tracking-tight text-white leading-none">
                Instant<span className="text-[#FFBF1F]">KA</span>
              </span>
              {embedded && (
                <Link
                  href={`/packs/${pack.slug}`}
                  className="ml-auto sm:ml-2 inline-flex items-center gap-1 rounded-full bg-black/20 hover:bg-black/30 px-3 py-1 text-[11px] font-bold text-white transition-colors"
                >
                  Full Screen <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <p className="text-xs sm:text-[13px] font-medium text-white/90 pt-1">
              {pack.breadcrumb}
            </p>
            <h1 className="text-xl sm:text-[28px] font-black tracking-tight text-white leading-tight">
              {pack.title}
            </h1>
          </div>

          <div className="text-left sm:text-right text-xs sm:text-[13px] font-semibold text-white/95 shrink-0">
            <p>About {pack.estimatedMinutes} minutes</p>
            <p className="text-white/85 font-medium">
              {pack.slides.length} slides · {pack.flashcards.length} cards · {rainItems.length} rain ·{" "}
              {pack.quiz.length} questions
            </p>
          </div>
        </div>
      </header>

      {/* STEPPER BAR (vivid gold active step pill) */}
      <nav className="w-full bg-[#1A1019] border-b border-white/10 px-3 sm:px-8 py-2.5">
        <div className="mx-auto max-w-6xl grid grid-cols-5 gap-1.5 sm:gap-3">
          {STEPS.map((s) => {
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`rounded-xl px-2 py-2.5 text-center transition-all cursor-pointer ${
                  active
                    ? "bg-[#FFBF1F] text-[#1A1019] shadow-md font-extrabold"
                    : "text-white/75 hover:text-white hover:bg-white/5 font-semibold"
                }`}
              >
                <span className="block text-[10px] sm:text-[11px] opacity-80 leading-none">
                  {s.number}
                </span>
                <span className="block text-xs sm:text-sm font-bold mt-1 truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MAIN CONTENT WORKSPACE */}
      <main className="flex-1 w-full px-4 sm:px-8 py-6 sm:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* ══════════════════ STEP 1: LISTEN ══════════════════ */}
          {step === "listen" && currentSlide && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left: Visual Diagram / Image */}
              <div className="lg:col-span-6">
                <PackVisualPanel
                  visualType={currentSlide.visualType}
                  imageUrl={currentSlide.visualImageUrl}
                  highlightKey={currentSlide.visualHighlightKey}
                  caption={currentSlide.visualCaption}
                  title={currentSlide.heading}
                  accentColor={accent}
                />
              </div>

              {/* Right: Bullets + Transcript + Free Voice Assistant */}
              <div className="lg:col-span-6 rounded-3xl bg-[#221723] border border-white/10 p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                      {currentSlide.heading}
                    </h2>
                    <span className="text-xs font-bold text-white/60 shrink-0 pt-1">
                      {slideIdx + 1} / {pack.slides.length}
                    </span>
                  </div>

                  {/* Highlighted bullet points */}
                  <ul className="space-y-2 text-sm sm:text-[15px] text-white/90 leading-relaxed">
                    {currentSlide.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-white/70 shrink-0" />
                        <HighlightedBullet text={b} accentColor={accent} />
                      </li>
                    ))}
                  </ul>

                  {/* Yellow left-bordered narration transcript */}
                  <div className="border-l-[3px] border-[#FFC107] pl-4 py-1 text-xs sm:text-sm text-white/75 leading-relaxed">
                    {isSpeaking && spokenCharIdx > 0 ? (
                      <>
                        <span className="text-white font-medium">
                          {activeScript.slice(0, spokenCharIdx)}
                        </span>
                        <span>{activeScript.slice(spokenCharIdx)}</span>
                      </>
                    ) : (
                      activeScript
                    )}
                  </div>
                </div>

                {/* Audio Controls + Slide Progress Pills */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={slideIdx === 0}
                        onClick={() => {
                          stopAllAudio();
                          setSlideIdx((i) => Math.max(0, i - 1));
                        }}
                        aria-label="Previous slide"
                        className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => (isSpeaking ? stopAllAudio() : playSlideAudio(slideIdx))}
                        className="h-11 px-5 rounded-full bg-white text-[#140E16] hover:bg-slate-100 font-extrabold text-sm inline-flex items-center gap-2 shadow-md transition-transform active:scale-95 cursor-pointer"
                      >
                        {isSpeaking ? (
                          <>
                            <Pause className="h-4 w-4 fill-current" /> Pause audio
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" /> Play audio
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          stopAllAudio();
                          if (slideIdx < pack.slides.length - 1) {
                            setSlideIdx((i) => i + 1);
                          } else {
                            setStep("flashcards");
                          }
                        }}
                        aria-label="Next slide"
                        className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Slide dots */}
                    <div className="flex items-center gap-1.5">
                      {pack.slides.map((s, i) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            stopAllAudio();
                            setSlideIdx(i);
                          }}
                          aria-label={`Slide ${i + 1}`}
                          className="h-2 rounded-full transition-all cursor-pointer"
                          style={{
                            width: i === slideIdx ? 22 : 10,
                            backgroundColor:
                              i === slideIdx
                                ? accent
                                : listenedSlides.has(s.id)
                                ? "rgba(255,193,7,0.65)"
                                : "rgba(255,255,255,0.2)",
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* FREE VOICE ASSISTANT TOOLBAR */}
                  <div className="rounded-2xl bg-black/25 border border-white/10 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#FFC107]">
                        <Volume2 className="h-3.5 w-3.5" /> Free AI Voice Assistant
                      </span>
                      <div className="flex items-center gap-2">
                        {currentSlide.narrationScriptHi && (
                          <button
                            type="button"
                            onClick={() => {
                              stopAllAudio();
                              setScriptLang((l) => (l === "en" ? "hi" : "en"));
                            }}
                            className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                          >
                            {scriptLang === "en" ? "EN → HI" : "HI → EN"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setAutoAdvance((a) => !a)}
                          className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                            autoAdvance
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-white/10 text-white/60"
                          }`}
                        >
                          Auto-next: {autoAdvance ? "ON" : "OFF"}
                        </button>
                        {isVoiceCommandSupported() && (
                          <button
                            type="button"
                            onClick={toggleVoiceCommands}
                            title='Hands-free voice commands: say "next", "back", "repeat", "pause", "flashcards", "word rain", or "quiz"'
                            className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 font-semibold cursor-pointer ${
                              micActive
                                ? "bg-rose-500 text-white animate-pulse"
                                : "bg-white/10 text-white/80 hover:bg-white/20"
                            }`}
                          >
                            {micActive ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3" />}
                            {micActive ? "Listening…" : "Voice Cmd"}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <select
                        value={selectedVoiceId}
                        onChange={(e) => {
                          stopAllAudio();
                          setSelectedVoiceId(e.target.value);
                        }}
                        aria-label="Choose narrator voice"
                        className="sm:col-span-8 h-8 rounded-lg bg-[#140E16] border border-white/15 px-2.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                      >
                        {voices.length === 0 ? (
                          <option value="">Default Device Voice</option>
                        ) : (
                          voices.slice(0, 18).map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name} ({v.lang})
                            </option>
                          ))
                        )}
                      </select>

                      <div className="sm:col-span-4 flex items-center gap-1">
                        {[0.85, 1.0, 1.2, 1.4].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setSpeechRate(r)}
                            className={`flex-1 h-8 rounded-lg text-[11px] font-bold cursor-pointer ${
                              speechRate === r
                                ? "bg-[#FFC107] text-[#140E16]"
                                : "bg-white/10 text-white/75 hover:bg-white/15"
                            }`}
                          >
                            {r}x
                          </button>
                        ))}
                      </div>
                    </div>

                    {lastVoiceCmd && (
                      <p className="text-[11px] text-emerald-300">
                        Heard command: {lastVoiceCmd}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════ STEP 2: FLASHCARDS ══════════════════ */}
          {step === "flashcards" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Card */}
              <div className="lg:col-span-6 rounded-3xl bg-[#221723] border border-white/10 p-6 sm:p-8 min-h-[340px] flex flex-col justify-between gap-6">
                {activeCard ? (
                  <>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-white/60">
                        <span className="inline-flex items-center gap-2">
                          Card {cardDisplayNumber} of {pack.flashcards.length}
                          {activeCard.tag && (
                            <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#FFC107] text-[10px] font-bold">
                              {activeCard.tag}
                            </span>
                          )}
                        </span>
                        <span>{cardQueue.length} left</span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                        {activeCard.question}
                      </h2>

                      {answerRevealed && (
                        <div className="space-y-3 pt-2 animate-in fade-in duration-200">
                          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-4">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                                Answer
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  speakText({
                                    text: `${activeCard.answer}. ${activeCard.memoryTrick || ""}`,
                                    voice: activeVoiceObj,
                                    rate: speechRate,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-white/80 hover:text-white cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" /> Listen
                              </button>
                            </div>
                            <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                              {activeCard.answer}
                            </p>
                          </div>

                          {activeCard.memoryTrick && (
                            <div className="rounded-2xl bg-[#FFC107]/10 border border-[#FFC107]/30 p-3.5">
                              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC107] mb-1">
                                Sound-Alike Memory Trick
                              </p>
                              <p className="text-xs sm:text-sm text-white/90">
                                {activeCard.memoryTrick}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-2">
                      {!answerRevealed ? (
                        <button
                          type="button"
                          onClick={() => setAnswerRevealed(true)}
                          className="h-12 px-7 rounded-2xl bg-white text-[#140E16] hover:bg-slate-100 font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer"
                        >
                          Show answer
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={handleForgotCard}
                            className="h-12 rounded-2xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4" /> Forgot (Retry)
                          </button>
                          <button
                            type="button"
                            onClick={handleRemembered}
                            className="h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1710] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Got it!
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="my-auto text-center space-y-4 py-6">
                    <span className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                      <CheckCircle2 className="h-8 w-8" />
                    </span>
                    <h3 className="text-2xl font-black text-white">All Flashcards Mastered!</h3>
                    <p className="text-sm text-white/70">
                      You remembered all {pack.flashcards.length} cards in this micro-topic.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={resetFlashcards}
                        className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" /> Practice Again
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep("word-rain")}
                        className="h-11 px-6 rounded-xl bg-[#FFC107] hover:bg-amber-400 text-[#140E16] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                      >
                        Next: Word Rain <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Panel: Synchronized Visual + Remembered Counter */}
              <div className="lg:col-span-6 space-y-3">
                <PackVisualPanel
                  visualType={
                    activeCard?.visualImageUrl
                      ? "image"
                      : pack.slides[0]?.visualType || "concept-card"
                  }
                  imageUrl={activeCard?.visualImageUrl || pack.slides[0]?.visualImageUrl}
                  highlightKey={activeCard?.visualHighlightKey || "all"}
                  caption={activeCard?.tag ? `Focus: ${activeCard.tag}` : pack.title}
                  title={pack.title}
                  accentColor={accent}
                />
                <div className="flex items-center justify-between px-1">
                  <p className="text-base sm:text-lg font-extrabold text-white">
                    <span style={{ color: accent }} className="text-2xl sm:text-3xl font-black mr-1">
                      {rememberedIds.size}
                    </span>
                    / {pack.flashcards.length} remembered
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep("word-rain")}
                    className="text-xs font-bold text-[#FFC107] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Jump to Word Rain <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════ STEP 3: WORD RAIN (CORE FOCUS) ══════════════════ */}
          {step === "word-rain" && (
            <div className="mx-auto max-w-3xl rounded-3xl bg-[#221723] border border-white/10 p-5 sm:p-7 space-y-5">
              {/* Top HUD */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-10 w-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: accent }}
                  >
                    <CloudRain className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
                      Word Rain Sprint
                    </h2>
                    <p className="text-xs text-white/65">
                      Catch the right answer before the falling clue hits the floor!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Speed selector */}
                  {(["calm", "normal", "rush"] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setRainSpeed(spd)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                        rainSpeed === spd
                          ? "bg-[#FFC107] text-[#140E16]"
                          : "bg-white/10 text-white/75 hover:bg-white/15"
                      }`}
                    >
                      {spd}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setRainVoiceOn((v) => !v)}
                    aria-label="Toggle voice pronunciation"
                    className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center text-white/80 cursor-pointer"
                  >
                    {rainVoiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>

                  {!rainFinished && (
                    <button
                      type="button"
                      onClick={() => setRainPaused((p) => !p)}
                      className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {rainPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                      {rainPaused ? "Resume" : "Pause"}
                    </button>
                  )}
                </div>
              </div>

              {/* Score / Streak / Lives Bar */}
              <div className="flex items-center justify-between rounded-2xl bg-black/25 border border-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold">
                <span className="text-[#FFC107]">Score: {rainScore}</span>
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <Flame className="h-4 w-4" /> Streak: {rainStreak}
                  {rainStreak >= 3 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-orange-500/20 text-[10px] font-black">
                      2x
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <Heart
                      key={i}
                      className={`h-4 w-4 ${
                        i < rainLives ? "text-rose-500 fill-rose-500" : "text-white/20"
                      }`}
                    />
                  ))}
                </span>
              </div>

              {!rainFinished && currentRainItem ? (
                <>
                  {/* Falling Arena */}
                  <div
                    className={`relative h-56 sm:h-64 rounded-2xl bg-[#131C2B] border overflow-hidden transition-colors ${
                      rainFeedback === "hit"
                        ? "border-emerald-400"
                        : rainFeedback === "miss"
                        ? "border-rose-500"
                        : "border-white/10"
                    }`}
                  >
                    {/* Subtle rain streaks */}
                    <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(236,19,95,0.4),_transparent_65%)]" />

                    <div className="absolute top-3 left-4 text-[11px] font-semibold text-white/50">
                      Word {rainIdx + 1} of {rainItems.length}
                    </div>

                    {/* Falling Pill */}
                    <div
                      className="absolute left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-2xl font-extrabold text-sm sm:text-base text-white shadow-xl border border-white/20 text-center max-w-[90%] transition-[top] duration-75"
                      style={{
                        top: `${rainDropY}%`,
                        backgroundColor: accent,
                      }}
                    >
                      {currentRainItem.prompt}
                    </div>

                    {/* Danger floor line */}
                    <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500/40 via-amber-400/60 to-rose-500/40" />
                  </div>

                  {/* Option Catch Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {currentRainItem.options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleRainPick(i)}
                        className="min-h-[52px] px-4 py-3 rounded-2xl bg-[#140E16] hover:bg-[#FFC107] hover:text-[#140E16] border border-white/15 font-extrabold text-sm text-white transition-all cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center space-y-4 py-6">
                  <span className="mx-auto h-14 w-14 rounded-2xl bg-[#FFC107]/20 text-[#FFC107] flex items-center justify-center">
                    <Trophy className="h-8 w-8" />
                  </span>
                  <h3 className="text-2xl font-black text-white">
                    {rainLives <= 0 ? "Out of Lives!" : "Word Rain Complete!"}
                  </h3>
                  <p className="text-sm text-white/75">
                    Score: <strong className="text-[#FFC107]">{rainScore}</strong> · Best Streak:{" "}
                    <strong className="text-orange-300">{rainBestStreak}</strong>
                  </p>
                  {rainMissed.length > 0 && (
                    <div className="text-left rounded-2xl bg-black/25 border border-white/10 p-4 space-y-2 max-w-md mx-auto">
                      <p className="text-xs font-extrabold uppercase text-rose-300">
                        Quick Recap of Missed Words
                      </p>
                      {rainMissed.map((m) => (
                        <p key={m.id} className="text-xs text-white/85">
                          • <strong>{m.prompt}</strong> →{" "}
                          <span className="text-emerald-300 font-bold">
                            {m.options[m.correctIndex]}
                          </span>
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetWordRain}
                      className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" /> Play Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("quiz")}
                      className="h-11 px-6 rounded-xl bg-[#FFC107] hover:bg-amber-400 text-[#140E16] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      Next: Quiz <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════ STEP 4: QUIZ ══════════════════ */}
          {step === "quiz" && currentQuiz && (
            <div className="max-w-2xl rounded-3xl bg-[#221622] border border-white/12 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-white/65">
                <span>
                  Question {quizIdx + 1} of {pack.quiz.length}
                </span>
                <span>Score: {quizScore}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                {currentQuiz.question}
              </h2>

              <div className="space-y-3">
                {currentQuiz.options.map((opt, i) => {
                  const isSelected = quizSelected === i;
                  const isCorrect = i === currentQuiz.correctIndex;
                  let cls =
                    "bg-[#19111B] border-white/15 hover:border-white/40 text-white";
                  if (quizSelected !== null) {
                    if (isCorrect) {
                      cls = "bg-emerald-500/20 border-emerald-400 text-emerald-200";
                    } else if (isSelected) {
                      cls = "bg-rose-500/20 border-rose-400 text-rose-200";
                    } else {
                      cls = "bg-[#19111B] border-white/10 text-white/50";
                    }
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={quizSelected !== null}
                      onClick={() => handleQuizSelect(i)}
                      className={`w-full text-left px-5 py-4 rounded-2xl border font-semibold text-sm sm:text-base flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizSelected !== null && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                      )}
                      {quizSelected !== null && isSelected && !isCorrect && (
                        <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && (
                <div className="space-y-4 pt-1">
                  {currentQuiz.explanation && (
                    <div className="rounded-2xl bg-black/25 border-l-[3px] border-[#FFC107] p-4 text-xs sm:text-sm text-white/85">
                      {currentQuiz.explanation}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="h-11 px-6 rounded-xl bg-[#FFC107] hover:bg-amber-400 text-[#140E16] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      {quizIdx < pack.quiz.length - 1 ? "Next Question" : "Finish & Review"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════ STEP 5: REVIEW ══════════════════ */}
          {step === "review" && (
            <div className="mx-auto max-w-4xl rounded-3xl bg-[#221723] border border-white/10 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FFC107]">
                    <Sparkles className="h-3.5 w-3.5" /> Micro-Topic Complete
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                    Your Mastery Summary
                  </h2>
                </div>
                {nextPack && (
                  <Link
                    href={`/packs/${nextPack.slug}`}
                    className="h-11 px-5 rounded-xl bg-[#FFC107] hover:bg-amber-400 text-[#140E16] text-sm font-extrabold inline-flex items-center gap-2"
                  >
                    Next Pack: {nextPack.title.slice(0, 26)}… <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-1">
                  <p className="text-xs text-white/60 font-semibold flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-[#FFC107]" /> Listen
                  </p>
                  <p className="text-2xl font-black text-white">
                    {listenedSlides.size} / {pack.slides.length}
                  </p>
                  <p className="text-[11px] text-white/55">slides played</p>
                </div>

                <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-1">
                  <p className="text-xs text-white/60 font-semibold flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-emerald-400" /> Flashcards
                  </p>
                  <p className="text-2xl font-black text-white">
                    {rememberedIds.size} / {pack.flashcards.length}
                  </p>
                  <p className="text-[11px] text-white/55">remembered</p>
                </div>

                <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-1">
                  <p className="text-xs text-white/60 font-semibold flex items-center gap-1.5">
                    <CloudRain className="h-3.5 w-3.5 text-pink-400" /> Word Rain
                  </p>
                  <p className="text-2xl font-black text-white">{rainScore}</p>
                  <p className="text-[11px] text-white/55">best streak: {rainBestStreak}</p>
                </div>

                <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-1">
                  <p className="text-xs text-white/60 font-semibold flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-sky-400" /> Quiz
                  </p>
                  <p className="text-2xl font-black text-white">
                    {quizScore} / {pack.quiz.length}
                  </p>
                  <p className="text-[11px] text-white/55">
                    {quizFinished ? "completed" : "in progress"}
                  </p>
                </div>
              </div>

              {(missedCardIds.size > 0 || quizMissedIds.length > 0) && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-400/25 p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                    Weak Spots to Revise Again
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-white/85">
                    {pack.flashcards
                      .filter((c) => missedCardIds.has(c.id))
                      .map((c) => (
                        <li key={c.id}>
                          • <strong>{c.question}</strong> →{" "}
                          <span className="text-emerald-300">{c.answer}</span>
                        </li>
                      ))}
                    {pack.quiz
                      .filter((q) => quizMissedIds.includes(q.id))
                      .map((q) => (
                        <li key={q.id}>
                          • <strong>{q.question}</strong> →{" "}
                          <span className="text-emerald-300">{q.options[q.correctIndex]}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetFlashcards();
                    setStep("flashcards");
                  }}
                  className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> Redo Flashcards
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetWordRain();
                    setStep("word-rain");
                  }}
                  className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <CloudRain className="h-4 w-4" /> Replay Word Rain
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetQuiz();
                    setStep("quiz");
                  }}
                  className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" /> Retake Quiz
                </button>
                <Link
                  href="/packs"
                  className="ml-auto text-xs sm:text-sm font-bold text-[#FFC107] hover:underline"
                >
                  Browse All Micro-Topic Packs →
                </Link>
              </div>
            </div>
          )}

          {/* FOOTNOTE (matches prototype footer) */}
          {pack.footnote && (
            <p className="text-xs text-white/50 max-w-4xl leading-relaxed pt-2">{pack.footnote}</p>
          )}
        </div>
      </main>
    </div>
  );
}
