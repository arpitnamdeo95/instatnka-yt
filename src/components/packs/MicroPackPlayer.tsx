"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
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
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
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

const STEPS: Array<{
  id: StepId;
  number: string;
  label: string;
  activeCls: string;
  dotCls: string;
}> = [
  {
    id: "listen",
    number: "Step 1",
    label: "Listen",
    activeCls: "bg-[#0F5C4C] text-white",
    dotCls: "bg-emerald-600",
  },
  {
    id: "flashcards",
    number: "Step 2",
    label: "Flashcards",
    activeCls: "bg-[#B45309] text-white",
    dotCls: "bg-amber-600",
  },
  {
    id: "word-rain",
    number: "Step 3",
    label: "Word Rain",
    activeCls: "bg-[#C2410C] text-white",
    dotCls: "bg-orange-600",
  },
  {
    id: "quiz",
    number: "Step 4",
    label: "Quiz",
    activeCls: "bg-[#5B21B6] text-white",
    dotCls: "bg-violet-600",
  },
  {
    id: "review",
    number: "Step 5",
    label: "Review",
    activeCls: "bg-[#18181B] dark:bg-slate-700 text-white",
    dotCls: "bg-stone-700",
  },
];

function HighlightedBullet({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-bold text-[#0F5C4C] dark:text-teal-300">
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

  const currentRainItem = rainItems[rainIdx];

  useEffect(() => {
    if (step !== "word-rain" || rainPaused || rainFinished || !currentRainItem) return;
    const intervalMs = rainSpeed === "calm" ? 130 : rainSpeed === "rush" ? 55 : 85;
    const timer = setInterval(() => {
      setRainDropY((y) => {
        if (y >= 86) {
          setRainFeedback("miss");
          setRainStreak(0);
          setRainMissed((prev) =>
            prev.some((x) => x.id === currentRainItem.id) ? prev : [...prev, currentRainItem]
          );
          setRainLives((lives) => {
            const nextLives = lives - 1;
            if (nextLives <= 0) setRainFinished(true);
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

  const cardDisplayNumber = Math.min(pack.flashcards.length, rememberedIds.size + 1);

  const isStepDone = (id: StepId): boolean => {
    if (id === "listen") return listenedSlides.size >= pack.slides.length && pack.slides.length > 0;
    if (id === "flashcards")
      return rememberedIds.size >= pack.flashcards.length && pack.flashcards.length > 0;
    if (id === "word-rain") return rainFinished && rainLives > 0;
    if (id === "quiz") return quizFinished;
    return false;
  };

  return (
    <div className="min-h-full bg-[#F7F6F2] dark:bg-[#0E1217] text-[#18181B] dark:text-slate-100 p-4 sm:p-6 lg:p-8 transition-colors">
      <div className="mx-auto max-w-[1240px] space-y-5">
        {/* EDITORIAL FOREST HEADER BANNER */}
        <header className="rounded-2xl bg-[#142620] text-white p-5 sm:p-7 border border-emerald-950/30 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/packs"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-xs font-semibold text-white transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> All Micro-Packs
                </Link>
                <span className="inline-flex items-center rounded-lg bg-amber-400/20 border border-amber-300/30 text-amber-200 px-2.5 py-1 text-xs font-bold">
                  {pack.subject}
                </span>
              </div>
              <p className="text-xs font-medium text-emerald-100/75">{pack.breadcrumb}</p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                {pack.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-amber-200">
                <Clock className="h-3.5 w-3.5" /> ~{pack.estimatedMinutes} min
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 text-emerald-100">
                {pack.slides.length} slides · {pack.flashcards.length} cards · {rainItems.length}{" "}
                rain · {pack.quiz.length} quiz
              </span>
            </div>
          </div>
        </header>

        {/* MULTI-COLOR 5-STEP PROGRESS BAR */}
        <nav
          aria-label="Micro-topic steps"
          className="rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-1.5 shadow-2xs"
        >
          <div className="grid grid-cols-5 gap-1.5">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = isStepDone(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`rounded-xl px-2.5 py-2.5 text-center transition-colors cursor-pointer relative ${
                    active
                      ? `${s.activeCls} shadow-xs`
                      : "text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    className={`flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold leading-none ${
                      active ? "text-white/85" : "text-stone-400 dark:text-slate-500"
                    }`}
                  >
                    {done ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      !active && <span className={`h-1.5 w-1.5 rounded-full ${s.dotCls}`} />
                    )}
                    <span>{s.number}</span>
                  </span>
                  <span className="block text-xs sm:text-sm font-bold mt-1 truncate">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ══════════════════ STEP 1: LISTEN ══════════════════ */}
        {step === "listen" && currentSlide && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 flex flex-col">
              <PackVisualPanel
                visualType={currentSlide.visualType}
                imageUrl={currentSlide.visualImageUrl}
                highlightKey={currentSlide.visualHighlightKey}
                caption={currentSlide.visualCaption}
                title={currentSlide.heading}
              />
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-5 sm:p-7 shadow-2xs flex flex-col justify-between gap-5 min-h-[380px]">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white leading-snug">
                    {currentSlide.heading}
                  </h2>
                  <span className="rounded-md bg-stone-100 dark:bg-white/10 px-2 py-0.5 text-xs font-bold text-stone-500 dark:text-slate-300 shrink-0">
                    {slideIdx + 1} / {pack.slides.length}
                  </span>
                </div>

                <ul className="space-y-2 text-sm sm:text-[15px] text-stone-700 dark:text-slate-200 leading-relaxed">
                  {currentSlide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0F5C4C] dark:bg-teal-400 shrink-0" />
                      <HighlightedBullet text={b} />
                    </li>
                  ))}
                </ul>

                <div className="border-l-[3px] border-amber-500 bg-amber-50/60 dark:bg-amber-500/[0.06] rounded-r-xl pl-4 pr-3 py-3 text-xs sm:text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                  {isSpeaking && spokenCharIdx > 0 ? (
                    <>
                      <span className="text-[#18181B] dark:text-white font-semibold">
                        {activeScript.slice(0, spokenCharIdx)}
                      </span>
                      <span>{activeScript.slice(spokenCharIdx)}</span>
                    </>
                  ) : (
                    activeScript
                  )}
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-stone-100 dark:border-white/[0.06]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={slideIdx === 0}
                      onClick={() => {
                        stopAllAudio();
                        setSlideIdx((i) => Math.max(0, i - 1));
                      }}
                      aria-label="Previous slide"
                      className="h-10 w-10 rounded-xl bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/15 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => (isSpeaking ? stopAllAudio() : playSlideAudio(slideIdx))}
                      className="h-10 px-5 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white font-bold text-sm inline-flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
                    >
                      {isSpeaking ? (
                        <>
                          <Pause className="h-4 w-4 fill-current" /> Pause Audio
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-current" /> Play Audio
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
                      className="h-10 w-10 rounded-xl bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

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
                          width: i === slideIdx ? 22 : 9,
                          backgroundColor:
                            i === slideIdx
                              ? "#0F5C4C"
                              : listenedSlides.has(s.id)
                              ? "#D97706"
                              : "rgba(148,163,184,0.35)",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* FREE VOICE ASSISTANT CONTROLS */}
                <div className="rounded-xl bg-stone-50 dark:bg-white/[0.03] border border-stone-200/80 dark:border-white/10 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0F5C4C] dark:text-teal-300">
                      <Volume2 className="h-3.5 w-3.5" /> Free Voice Assistant
                    </span>
                    <div className="flex items-center gap-1.5">
                      {currentSlide.narrationScriptHi && (
                        <button
                          type="button"
                          onClick={() => {
                            stopAllAudio();
                            setScriptLang((l) => (l === "en" ? "hi" : "en"));
                          }}
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-white/10 border border-stone-200 dark:border-white/10 font-semibold cursor-pointer"
                        >
                          {scriptLang === "en" ? "EN → HI" : "HI → EN"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setAutoAdvance((a) => !a)}
                        className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                          autoAdvance
                            ? "bg-emerald-600/15 text-emerald-800 dark:text-emerald-300"
                            : "bg-stone-200 dark:bg-white/10 text-stone-600 dark:text-slate-400"
                        }`}
                      >
                        Auto-next: {autoAdvance ? "ON" : "OFF"}
                      </button>
                      {isVoiceCommandSupported() && (
                        <button
                          type="button"
                          onClick={toggleVoiceCommands}
                          title='Say "next", "back", "repeat", "pause", "flashcards", "word rain", or "quiz"'
                          className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 font-semibold cursor-pointer ${
                            micActive
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-white dark:bg-white/10 border border-stone-200 dark:border-white/10 text-stone-700 dark:text-slate-200"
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
                      className="sm:col-span-8 h-8 rounded-lg bg-white dark:bg-[#0E1217] border border-stone-200 dark:border-white/15 px-2.5 text-xs focus:outline-none focus:border-[#0F5C4C]"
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
                              ? "bg-[#0F5C4C] text-white"
                              : "bg-white dark:bg-white/10 border border-stone-200 dark:border-white/10 text-stone-600 dark:text-slate-300"
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {lastVoiceCmd && (
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-6 sm:p-7 shadow-2xs min-h-[380px] flex flex-col justify-between gap-6">
              {activeCard ? (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                      <span className="inline-flex items-center gap-2">
                        Card {cardDisplayNumber} of {pack.flashcards.length}
                        {activeCard.tag && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                            {activeCard.tag}
                          </span>
                        )}
                      </span>
                      <span>{cardQueue.length} remaining</span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-[28px] font-bold text-[#18181B] dark:text-white leading-snug">
                      {activeCard.question}
                    </h2>

                    {answerRevealed && (
                      <div className="space-y-3 pt-1">
                        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 p-4">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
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
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" /> Listen
                            </button>
                          </div>
                          <p className="text-sm sm:text-base font-bold text-stone-900 dark:text-white leading-relaxed">
                            {activeCard.answer}
                          </p>
                        </div>

                        {activeCard.memoryTrick && (
                          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/30 p-3.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
                              Memory Trick
                            </p>
                            <p className="text-xs sm:text-sm text-stone-700 dark:text-slate-200">
                              {activeCard.memoryTrick}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-stone-100 dark:border-white/[0.06]">
                    {!answerRevealed ? (
                      <button
                        type="button"
                        onClick={() => setAnswerRevealed(true)}
                        className="h-11 px-6 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-sm shadow-2xs transition-colors cursor-pointer"
                      >
                        Show Answer
                      </button>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={handleForgotCard}
                          className="h-11 rounded-xl bg-stone-100 dark:bg-white/10 hover:bg-rose-50 dark:hover:bg-rose-500/20 border border-stone-200 dark:border-white/15 text-stone-700 dark:text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" /> Retry Later
                        </button>
                        <button
                          type="button"
                          onClick={handleRemembered}
                          className="h-11 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Remembered
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="my-auto text-center space-y-4 py-6">
                  <span className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#18181B] dark:text-white">
                    All Flashcards Mastered!
                  </h3>
                  <p className="text-sm text-stone-500 dark:text-slate-400">
                    You remembered all {pack.flashcards.length} cards in this micro-topic.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetFlashcards}
                      className="h-10 px-5 rounded-xl bg-stone-100 dark:bg-white/10 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" /> Practice Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("word-rain")}
                      className="h-10 px-6 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      Next: Word Rain <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-3">
              <div className="flex-1">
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
                />
              </div>
              <div className="rounded-xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] px-4 py-3 flex items-center justify-between">
                <p className="text-sm font-bold text-[#18181B] dark:text-white">
                  <span className="text-xl font-black text-[#B45309] dark:text-amber-400 mr-1.5">
                    {rememberedIds.size}
                  </span>
                  / {pack.flashcards.length} cards remembered
                </p>
                <button
                  type="button"
                  onClick={() => setStep("word-rain")}
                  className="text-xs font-bold text-[#C2410C] dark:text-orange-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Continue to Word Rain <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════ STEP 3: WORD RAIN ══════════════════ */}
        {step === "word-rain" && (
          <div className="mx-auto max-w-3xl rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-5 sm:p-7 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-[#C2410C]/12 text-[#C2410C] dark:text-orange-400 flex items-center justify-center">
                  <CloudRain className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#18181B] dark:text-white leading-tight">
                    Word Rain Sprint
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    Catch the matching answer before the falling clue hits the line.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(["calm", "normal", "rush"] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setRainSpeed(spd)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                      rainSpeed === spd
                        ? "bg-[#C2410C] text-white"
                        : "bg-stone-100 dark:bg-white/10 text-stone-600 dark:text-slate-300"
                    }`}
                  >
                    {spd}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setRainVoiceOn((v) => !v)}
                  aria-label="Toggle voice pronunciation"
                  className="h-8 w-8 rounded-lg bg-stone-100 dark:bg-white/10 flex items-center justify-center text-stone-600 dark:text-slate-200 cursor-pointer"
                >
                  {rainVoiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                {!rainFinished && (
                  <button
                    type="button"
                    onClick={() => setRainPaused((p) => !p)}
                    className="h-8 px-3 rounded-lg bg-stone-100 dark:bg-white/10 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {rainPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {rainPaused ? "Resume" : "Pause"}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold">
              <span className="text-[#0F5C4C] dark:text-teal-300">Score: {rainScore}</span>
              <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-amber-300">
                <Flame className="h-4 w-4" /> Streak: {rainStreak}
                {rainStreak >= 3 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px] font-black">
                    2x
                  </span>
                )}
              </span>
              <span className="inline-flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-4 w-4 ${
                      i < rainLives ? "text-rose-600 fill-rose-600" : "text-stone-300 dark:text-white/20"
                    }`}
                  />
                ))}
              </span>
            </div>

            {!rainFinished && currentRainItem ? (
              <>
                <div
                  className={`relative h-56 sm:h-64 rounded-xl bg-[#102129] border-2 overflow-hidden transition-colors ${
                    rainFeedback === "hit"
                      ? "border-emerald-500"
                      : rainFeedback === "miss"
                      ? "border-rose-500"
                      : "border-stone-200 dark:border-white/10"
                  }`}
                >
                  <div className="absolute top-3 left-4 text-[11px] font-semibold text-slate-300/75">
                    Word {rainIdx + 1} of {rainItems.length}
                  </div>

                  <div
                    className="absolute left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl bg-[#C2410C] font-bold text-sm sm:text-base text-white shadow-md border border-white/20 text-center max-w-[90%] transition-[top] duration-75"
                    style={{ top: `${rainDropY}%` }}
                  >
                    {currentRainItem.prompt}
                  </div>

                  <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500/70" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentRainItem.options.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleRainPick(i)}
                      className="min-h-[50px] px-4 py-3 rounded-xl bg-stone-50 dark:bg-white/5 hover:bg-[#142620] hover:text-white dark:hover:bg-[#0F5C4C] border border-stone-200 dark:border-white/15 font-bold text-sm text-[#18181B] dark:text-white transition-colors cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center space-y-4 py-6">
                <span className="mx-auto h-14 w-14 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                  <Trophy className="h-8 w-8" />
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#18181B] dark:text-white">
                  {rainLives <= 0 ? "Round Over!" : "Word Rain Complete!"}
                </h3>
                <p className="text-sm text-stone-500 dark:text-slate-400">
                  Score: <strong className="text-[#0F5C4C] dark:text-teal-300">{rainScore}</strong> ·
                  Best Streak: <strong className="text-[#B45309]">{rainBestStreak}</strong>
                </p>
                {rainMissed.length > 0 && (
                  <div className="text-left rounded-xl bg-stone-50 dark:bg-white/5 border border-stone-200 dark:border-white/10 p-4 space-y-2 max-w-md mx-auto">
                    <p className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-400">
                      Quick Recap of Missed Words
                    </p>
                    {rainMissed.map((m) => (
                      <p key={m.id} className="text-xs text-stone-700 dark:text-slate-200">
                        • <strong>{m.prompt}</strong> →{" "}
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">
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
                    className="h-10 px-5 rounded-xl bg-stone-100 dark:bg-white/10 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" /> Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("quiz")}
                    className="h-10 px-6 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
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
          <div className="mx-auto max-w-3xl rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-stone-500">
              <span>
                Question {quizIdx + 1} of {pack.quiz.length}
              </span>
              <span className="rounded-md bg-violet-500/12 text-violet-800 dark:text-violet-300 px-2.5 py-0.5 font-bold">
                Score: {quizScore}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white leading-snug">
              {currentQuiz.question}
            </h2>

            <div className="space-y-2.5">
              {currentQuiz.options.map((opt, i) => {
                const isSelected = quizSelected === i;
                const isCorrect = i === currentQuiz.correctIndex;
                let cls =
                  "bg-stone-50 dark:bg-white/[0.03] border-stone-200 dark:border-white/15 hover:border-[#5B21B6] text-stone-800 dark:text-white";
                if (quizSelected !== null) {
                  if (isCorrect) {
                    cls =
                      "bg-emerald-50 dark:bg-emerald-500/20 border-emerald-600 text-emerald-900 dark:text-emerald-200";
                  } else if (isSelected) {
                    cls =
                      "bg-rose-50 dark:bg-rose-500/20 border-rose-500 text-rose-900 dark:text-rose-200";
                  } else {
                    cls =
                      "bg-stone-50 dark:bg-white/[0.02] border-stone-200/60 dark:border-white/10 text-stone-400";
                  }
                }
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={quizSelected !== null}
                    onClick={() => handleQuizSelect(i)}
                    className={`w-full text-left px-5 py-3.5 rounded-xl border font-semibold text-sm sm:text-base flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span>{opt}</span>
                    {quizSelected !== null && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    )}
                    {quizSelected !== null && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {quizSelected !== null && (
              <div className="space-y-4 pt-1">
                {currentQuiz.explanation && (
                  <div className="rounded-xl bg-stone-50 dark:bg-white/[0.04] border-l-[3px] border-[#5B21B6] p-4 text-xs sm:text-sm text-stone-700 dark:text-slate-200">
                    {currentQuiz.explanation}
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="h-10 px-6 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {quizIdx < pack.quiz.length - 1 ? "Next Question" : "View Summary"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════ STEP 5: REVIEW ══════════════════ */}
        {step === "review" && (
          <div className="mx-auto max-w-4xl rounded-2xl bg-white dark:bg-[#151B23] border border-stone-200/90 dark:border-white/[0.08] p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5C4C] dark:text-teal-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Pack Summary
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white mt-1">
                  Topic Completion Report
                </h2>
              </div>
              {nextPack && (
                <Link
                  href={`/packs/${nextPack.slug}`}
                  className="h-10 px-5 rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white text-sm font-bold inline-flex items-center gap-2"
                >
                  Next Pack: {nextPack.title.slice(0, 26)}… <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/[0.08] border border-emerald-200/70 dark:border-emerald-500/20 p-4 space-y-1">
                <p className="text-xs text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5" /> Listen
                </p>
                <p className="text-2xl font-black text-[#18181B] dark:text-white">
                  {listenedSlides.size} / {pack.slides.length}
                </p>
                <p className="text-[11px] text-stone-500">slides played</p>
              </div>

              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/[0.08] border border-amber-200/70 dark:border-amber-500/20 p-4 space-y-1">
                <p className="text-xs text-amber-800 dark:text-amber-300 font-bold flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" /> Flashcards
                </p>
                <p className="text-2xl font-black text-[#18181B] dark:text-white">
                  {rememberedIds.size} / {pack.flashcards.length}
                </p>
                <p className="text-[11px] text-stone-500">remembered</p>
              </div>

              <div className="rounded-xl bg-orange-50/70 dark:bg-orange-500/[0.08] border border-orange-200/70 dark:border-orange-500/20 p-4 space-y-1">
                <p className="text-xs text-[#C2410C] dark:text-orange-300 font-bold flex items-center gap-1.5">
                  <CloudRain className="h-3.5 w-3.5" /> Word Rain
                </p>
                <p className="text-2xl font-black text-[#18181B] dark:text-white">{rainScore}</p>
                <p className="text-[11px] text-stone-500">best streak: {rainBestStreak}</p>
              </div>

              <div className="rounded-xl bg-violet-50/70 dark:bg-violet-500/[0.08] border border-violet-200/70 dark:border-violet-500/20 p-4 space-y-1">
                <p className="text-xs text-violet-800 dark:text-violet-300 font-bold flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5" /> Quiz
                </p>
                <p className="text-2xl font-black text-[#18181B] dark:text-white">
                  {quizScore} / {pack.quiz.length}
                </p>
                <p className="text-[11px] text-stone-500">
                  {quizFinished ? "completed" : "in progress"}
                </p>
              </div>
            </div>

            {(missedCardIds.size > 0 || quizMissedIds.length > 0) && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-400/25 p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  Items to Revise Again
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-slate-200">
                  {pack.flashcards
                    .filter((c) => missedCardIds.has(c.id))
                    .map((c) => (
                      <li key={c.id}>
                        • <strong>{c.question}</strong> →{" "}
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                          {c.answer}
                        </span>
                      </li>
                    ))}
                  {pack.quiz
                    .filter((q) => quizMissedIds.includes(q.id))
                    .map((q) => (
                      <li key={q.id}>
                        • <strong>{q.question}</strong> →{" "}
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                          {q.options[q.correctIndex]}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-100 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  resetFlashcards();
                  setStep("flashcards");
                }}
                className="h-10 px-4 rounded-xl bg-stone-100 dark:bg-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> Redo Flashcards
              </button>
              <button
                type="button"
                onClick={() => {
                  resetWordRain();
                  setStep("word-rain");
                }}
                className="h-10 px-4 rounded-xl bg-stone-100 dark:bg-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <CloudRain className="h-4 w-4" /> Replay Word Rain
              </button>
              <button
                type="button"
                onClick={() => {
                  resetQuiz();
                  setStep("quiz");
                }}
                className="h-10 px-4 rounded-xl bg-stone-100 dark:bg-white/10 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" /> Retake Quiz
              </button>
              <Link
                href="/packs"
                className="ml-auto text-xs sm:text-sm font-bold text-[#0F5C4C] dark:text-teal-300 hover:underline"
              >
                Browse All Micro-Topic Packs →
              </Link>
            </div>
          </div>
        )}

        {pack.footnote && (
          <p className="text-xs text-stone-500 dark:text-slate-400 max-w-4xl leading-relaxed px-1">
            {pack.footnote}
          </p>
        )}
      </div>
    </div>
  );
}
