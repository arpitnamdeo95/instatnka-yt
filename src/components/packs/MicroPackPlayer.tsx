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
  Sparkles,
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

function HighlightedBullet({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong
              key={i}
              className="font-bold text-[#4F46E5] dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-1 rounded"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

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
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const quizScore = useMemo(() => {
    return pack.quiz.reduce((acc, q) => {
      return quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
    }, 0);
  }, [pack.quiz, quizAnswers]);

  const quizMissedIds = useMemo(() => {
    return pack.quiz
      .filter((q) => quizAnswers[q.id] !== undefined && quizAnswers[q.id] !== q.correctIndex)
      .map((q) => q.id);
  }, [pack.quiz, quizAnswers]);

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
        if (y >= 84) {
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
          return 84;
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
  const currentQuizSelected = currentQuiz ? (quizAnswers[currentQuiz.id] ?? null) : null;

  const handleQuizSelect = (optIdx: number) => {
    if (!currentQuiz || currentQuizSelected !== null) return;
    setQuizAnswers((prev) => ({ ...prev, [currentQuiz.id]: optIdx }));
    if (Object.keys(quizAnswers).length + 1 >= pack.quiz.length) {
      setQuizFinished(true);
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx < pack.quiz.length - 1) {
      setQuizIdx((i) => i + 1);
    } else {
      setQuizFinished(true);
      setStep("review");
    }
  };

  const resetQuiz = () => {
    setQuizIdx(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  const nextPack = useMemo(() => {
    const idx = allPacks.findIndex((p) => p.slug === pack.slug);
    if (idx >= 0 && idx < allPacks.length - 1) return allPacks[idx + 1];
    return null;
  }, [allPacks, pack.slug]);

  const cardDisplayNumber = Math.min(pack.flashcards.length, rememberedIds.size + 1);

  const stepsMeta: Array<{
    id: StepId;
    num: string;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    barColor: string;
    activeText: string;
    activeBg: string;
    done: boolean;
  }> = [
    {
      id: "listen",
      num: "01",
      label: "Listen",
      sub: `${slideIdx + 1}/${pack.slides.length} slides`,
      icon: Volume2,
      barColor: "bg-emerald-500",
      activeText: "text-emerald-700 dark:text-emerald-300",
      activeBg: "bg-emerald-50/70 dark:bg-emerald-500/10",
      done: listenedSlides.size >= pack.slides.length && pack.slides.length > 0,
    },
    {
      id: "flashcards",
      num: "02",
      label: "Flashcards",
      sub: `${rememberedIds.size}/${pack.flashcards.length} mastered`,
      icon: Layers,
      barColor: "bg-amber-500",
      activeText: "text-amber-700 dark:text-amber-300",
      activeBg: "bg-amber-50/70 dark:bg-amber-500/10",
      done: rememberedIds.size >= pack.flashcards.length && pack.flashcards.length > 0,
    },
    {
      id: "word-rain",
      num: "03",
      label: "Word Rain",
      sub: `${rainScore} pts`,
      icon: CloudRain,
      barColor: "bg-rose-500",
      activeText: "text-rose-700 dark:text-rose-300",
      activeBg: "bg-rose-50/70 dark:bg-rose-500/10",
      done: rainFinished && rainLives > 0,
    },
    {
      id: "quiz",
      num: "04",
      label: "Quiz",
      sub: `${quizScore}/${pack.quiz.length} score`,
      icon: HelpCircle,
      barColor: "bg-indigo-600",
      activeText: "text-indigo-700 dark:text-indigo-300",
      activeBg: "bg-indigo-50/70 dark:bg-indigo-500/10",
      done: quizFinished,
    },
    {
      id: "review",
      num: "05",
      label: "Review",
      sub: "Report",
      icon: Trophy,
      barColor: "bg-slate-800 dark:bg-slate-300",
      activeText: "text-slate-900 dark:text-white",
      activeBg: "bg-slate-100/90 dark:bg-white/10",
      done: false,
    },
  ];

  const completedStagesCount = stepsMeta.filter((s) => s.done).length;

  return (
    <div className="min-h-full bg-[#F8FAFC] dark:bg-[#090D16] text-[#0F172A] dark:text-slate-100 p-4 sm:p-6 lg:p-7 transition-colors">
      <div className="mx-auto max-w-[1240px] space-y-5">
        {/* ═══════════════════════════════════════════════════════════
            UNIFIED LOCKED HEADER + ATTACHED 5-STEP WORKSPACE BAR
            ═══════════════════════════════════════════════════════════ */}
        <section className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          {/* Top Title & Metadata Row */}
          <div className="px-5 py-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/packs"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> All Packs
                </Link>
                <span className="inline-flex items-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-300 px-2.5 py-1 text-xs font-bold">
                  {pack.subject}
                </span>
                <span className="hidden sm:inline text-xs text-slate-400 truncate">
                  {pack.breadcrumb}
                </span>
              </div>
              <h1 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-snug truncate">
                {pack.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> ~{pack.estimatedMinutes} min
              </span>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800/90 px-3.5 py-2 flex items-center gap-2.5">
                <div className="text-right">
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-none">
                    {completedStagesCount} / 4 Stages
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Pack Progress</p>
                </div>
                <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.max(10, (completedStagesCount / 4) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Attached 5-Step Segmented Bar (exact full width, zero jumping) */}
          <nav
            aria-label="Micro-topic steps"
            className="grid grid-cols-5 border-t border-slate-200 dark:border-slate-800 divide-x divide-slate-200/80 dark:divide-slate-800"
          >
            {stepsMeta.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`relative px-2 sm:px-4 py-3 text-left transition-colors cursor-pointer flex items-center justify-center sm:justify-between gap-2 ${
                    active
                      ? s.activeBg
                      : "bg-slate-50/50 dark:bg-slate-900/30 hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`hidden sm:flex h-7 w-7 rounded-lg items-center justify-center text-xs font-bold shrink-0 ${
                        s.done
                          ? "bg-emerald-500 text-white"
                          : active
                          ? `${s.barColor} text-white`
                          : "bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {s.done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 text-center sm:text-left">
                      <p
                        className={`text-xs sm:text-sm font-bold truncate leading-tight ${
                          active ? s.activeText : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {s.label}
                      </p>
                      <p className="hidden md:block text-[11px] text-slate-400 truncate mt-0.5">
                        {s.sub}
                      </p>
                    </div>
                  </div>
                  {active && (
                    <span className={`absolute bottom-0 inset-x-0 h-[3px] ${s.barColor}`} />
                  )}
                </button>
              );
            })}
          </nav>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            LOCKED 12-COLUMN FIXED-HEIGHT WORKSPACE STAGE (ALL 5 STEPS)
            ═══════════════════════════════════════════════════════════ */}

        {/* ── STEP 1: LISTEN (6 COLS VISUAL + 6 COLS NARRATION CARD, EQUAL 540px HEIGHT) ── */}
        {step === "listen" && currentSlide && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[540px] items-stretch">
            {/* Left 6 Cols: Locked Visual Card */}
            <div className="lg:col-span-6 h-full min-h-[340px]">
              <PackVisualPanel
                visualType={currentSlide.visualType}
                imageUrl={currentSlide.visualImageUrl}
                highlightKey={currentSlide.visualHighlightKey}
                caption={currentSlide.visualCaption}
                title={currentSlide.heading}
              />
            </div>

            {/* Right 6 Cols: Locked Slide & Voice Assistant Card */}
            <div className="lg:col-span-6 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden min-h-[420px]">
              {/* Top Voice Assistant Compact Bar */}
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-xs font-bold">
                    Slide {slideIdx + 1} of {pack.slides.length}
                  </span>
                  <select
                    value={selectedVoiceId}
                    onChange={(e) => {
                      stopAllAudio();
                      setSelectedVoiceId(e.target.value);
                    }}
                    aria-label="Choose narrator voice"
                    className="h-7 max-w-[155px] sm:max-w-[190px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {voices.length === 0 ? (
                      <option value="">Default Voice</option>
                    ) : (
                      voices.slice(0, 16).map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.lang})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  {[1.0, 1.2, 1.4].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSpeechRate(r)}
                      className={`h-7 px-2 rounded-md text-[11px] font-bold cursor-pointer ${
                        speechRate === r
                          ? "bg-[#4F46E5] text-white"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {r}x
                    </button>
                  ))}

                  {currentSlide.narrationScriptHi && (
                    <button
                      type="button"
                      onClick={() => {
                        stopAllAudio();
                        setScriptLang((l) => (l === "en" ? "hi" : "en"));
                      }}
                      className="h-7 px-2 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      {scriptLang.toUpperCase()}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setAutoAdvance((a) => !a)}
                    title="Auto-play next slide"
                    className={`h-7 px-2 rounded-md text-[11px] font-bold cursor-pointer ${
                      autoAdvance
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500"
                    }`}
                  >
                    Auto
                  </button>

                  {isVoiceCommandSupported() && (
                    <button
                      type="button"
                      onClick={toggleVoiceCommands}
                      title='Voice commands: say "next", "back", "repeat", "pause", "flashcards", "word rain", or "quiz"'
                      className={`h-7 w-7 rounded-md flex items-center justify-center cursor-pointer ${
                        micActive
                          ? "bg-rose-600 text-white animate-pulse"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {micActive ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Middle Slide Content (prevents card height bouncing!) */}
              <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white leading-snug">
                  {currentSlide.heading}
                </h2>

                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentSlide.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3.5 py-2.5"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <HighlightedBullet text={b} />
                    </li>
                  ))}
                </ul>

                <div className="border-l-[3px] border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/[0.07] rounded-r-xl pl-4 pr-3.5 py-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isSpeaking && spokenCharIdx > 0 ? (
                    <>
                      <span className="text-[#0F172A] dark:text-white font-semibold">
                        {activeScript.slice(0, spokenCharIdx)}
                      </span>
                      <span>{activeScript.slice(spokenCharIdx)}</span>
                    </>
                  ) : (
                    activeScript
                  )}
                </div>

                {lastVoiceCmd && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    Voice command: {lastVoiceCmd}
                  </p>
                )}
              </div>

              {/* Fixed Bottom Playback Footer */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={slideIdx === 0}
                    onClick={() => {
                      stopAllAudio();
                      setSlideIdx((i) => Math.max(0, i - 1));
                    }}
                    aria-label="Previous slide"
                    className="h-10 w-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 disabled:opacity-35 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => (isSpeaking ? stopAllAudio() : playSlideAudio(slideIdx))}
                    className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
                  >
                    {isSpeaking ? (
                      <>
                        <Pause className="h-4 w-4 fill-current" /> Pause Narration
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" /> Play Narration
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
                    className="h-10 w-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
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
                        width: i === slideIdx ? 20 : 8,
                        backgroundColor:
                          i === slideIdx
                            ? "#059669"
                            : listenedSlides.has(s.id)
                            ? "#6366F1"
                            : "rgba(148,163,184,0.35)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: FLASHCARDS (7 COLS CARD + 5 COLS UNIFIED VISUAL/PROGRESS CARD, EQUAL 540px HEIGHT) ── */}
        {step === "flashcards" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[540px] items-stretch">
            {/* Left 7 Cols: Locked Flashcard Frame */}
            <div className="lg:col-span-7 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden min-h-[420px]">
              <div className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 text-xs font-bold">
                    Card {cardDisplayNumber} of {pack.flashcards.length}
                  </span>
                  {activeCard?.tag && (
                    <span className="rounded-md bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {activeCard.tag}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {activeCard && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText({
                          text: answerRevealed
                            ? `${activeCard.answer}. ${activeCard.memoryTrick || ""}`
                            : activeCard.question,
                          voice: activeVoiceObj,
                          rate: speechRate,
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Read Aloud
                    </button>
                  )}
                  <span className="text-xs font-semibold text-slate-400">
                    {cardQueue.length} remaining
                  </span>
                </div>
              </div>

              {activeCard ? (
                <>
                  <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-center space-y-5">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Question Prompt
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white leading-snug">
                        {activeCard.question}
                      </h2>
                    </div>

                    {answerRevealed ? (
                      <div className="space-y-3">
                        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/30 p-4">
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
                            Verified Answer
                          </p>
                          <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                            {activeCard.answer}
                          </p>
                        </div>

                        {activeCard.memoryTrick && (
                          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
                              Memory Trick
                            </p>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                              {activeCard.memoryTrick}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/30 p-5 text-center">
                        <p className="text-xs text-slate-400">
                          Think of the answer first, then click <strong>Reveal Answer</strong> below.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
                    {!answerRevealed ? (
                      <button
                        type="button"
                        onClick={() => setAnswerRevealed(true)}
                        className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm shadow-2xs transition-colors cursor-pointer"
                      >
                        Reveal Answer
                      </button>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={handleForgotCard}
                          className="h-11 rounded-xl bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/15 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4 text-rose-500" /> Retry Later
                        </button>
                        <button
                          type="button"
                          onClick={handleRemembered}
                          className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Got It — Remembered
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <span className="h-14 w-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#0F172A] dark:text-white">
                    All {pack.flashcards.length} Flashcards Mastered!
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                    Great recall! Move on to Word Rain to test your speed under pressure.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetFlashcards}
                      className="h-10 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" /> Practice Deck Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("word-rain")}
                      className="h-10 px-6 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      Next: Word Rain <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Cols: Single Unified Visual + Deck Mastery Card (exact equal height!) */}
            <div className="lg:col-span-5 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden min-h-[380px]">
              <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Visual Map &amp; Deck Tracker
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {rememberedIds.size} / {pack.flashcards.length} Remembered
                </span>
              </div>

              <div className="flex-1 min-h-[210px] p-4 flex flex-col">
                <PackVisualPanel
                  bare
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

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 space-y-2.5 shrink-0">
                <div className="flex flex-wrap gap-1.5">
                  {pack.flashcards.map((fc, i) => {
                    const done = rememberedIds.has(fc.id);
                    const current = activeCard?.id === fc.id;
                    const missed = missedCardIds.has(fc.id);
                    return (
                      <span
                        key={fc.id}
                        className={`h-7 min-w-[28px] px-1.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center border ${
                          done
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : current
                            ? "bg-amber-500 border-amber-500 text-white"
                            : missed
                            ? "bg-rose-500/15 border-rose-400/40 text-rose-600 dark:text-rose-300"
                            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
                        }`}
                      >
                        {i + 1}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[11px] text-slate-500">
                    Missed cards automatically re-queue
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep("word-rain")}
                    className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Word Rain <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: WORD RAIN (8 COLS ARENA + 4 COLS SCOREBOARD, EQUAL 540px HEIGHT) ── */}
        {step === "word-rain" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[540px] items-stretch">
            {/* Left 8 Cols: Rain Arcade Arena */}
            <div className="lg:col-span-8 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden min-h-[420px]">
              <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <CloudRain className="h-4 w-4 text-rose-600" />
                  <span className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-white">
                    Word Rain Reflex Arena
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {rainFinished ? "Completed" : `Clue ${rainIdx + 1} of ${rainItems.length}`}
                </span>
              </div>

              {!rainFinished && currentRainItem ? (
                <>
                  <div
                    className={`relative flex-1 min-h-[250px] m-4 rounded-xl bg-[#0B1120] border-2 overflow-hidden transition-colors ${
                      rainFeedback === "hit"
                        ? "border-emerald-500"
                        : rainFeedback === "miss"
                        ? "border-rose-500"
                        : "border-slate-800"
                    }`}
                  >
                    {/* Subtle vertical alignment lanes */}
                    <div className="absolute inset-0 grid grid-cols-3 divide-x divide-white/[0.04] pointer-events-none">
                      <div />
                      <div />
                      <div />
                    </div>

                    <div
                      className="absolute left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-xl bg-rose-600 font-bold text-sm sm:text-base text-white shadow-lg border border-rose-400/40 text-center max-w-[88%] transition-[top] duration-75"
                      style={{ top: `${rainDropY}%` }}
                    >
                      {currentRainItem.prompt}
                    </div>

                    <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500" />
                  </div>

                  <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                    {currentRainItem.options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleRainPick(i)}
                        className="h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-[#4F46E5] hover:text-white dark:hover:bg-[#4F46E5] border border-slate-200 dark:border-slate-700 font-bold text-xs sm:text-sm text-[#0F172A] dark:text-white transition-colors cursor-pointer truncate"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <span className="h-14 w-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center">
                    <Trophy className="h-8 w-8" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#0F172A] dark:text-white">
                    {rainLives <= 0 ? "Out of Lives!" : "Word Rain Sprint Complete!"}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Final Score: <strong className="text-indigo-600 dark:text-indigo-400">{rainScore}</strong>{" "}
                    · Best Streak: <strong className="text-amber-600">{rainBestStreak}</strong>
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetWordRain}
                      className="h-10 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" /> Play Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("quiz")}
                      className="h-10 px-6 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      Next: Take Quiz <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right 4 Cols: Scoreboard, Speed & Missed Recap */}
            <div className="lg:col-span-4 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between overflow-hidden min-h-[340px]">
              <div className="p-5 space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Live Scoreboard
                  </span>
                  <div className="inline-flex items-center gap-1">
                    {[0, 1, 2].map((i) => (
                      <Heart
                        key={i}
                        className={`h-4 w-4 ${
                          i < rainLives
                            ? "text-rose-500 fill-rose-500"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3.5">
                    <p className="text-[11px] text-slate-500 font-semibold">Points</p>
                    <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-0.5">
                      {rainScore}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/20 p-3.5">
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" /> Streak
                    </p>
                    <p className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-0.5">
                      {rainStreak}
                      {rainStreak >= 3 && <span className="text-xs ml-1">2x</span>}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-slate-500">Drop Speed</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["calm", "normal", "rush"] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setRainSpeed(spd)}
                        className={`h-8 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                          rainSpeed === spd
                            ? "bg-rose-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {spd}
                      </button>
                    ))}
                  </div>
                </div>

                {rainMissed.length > 0 && (
                  <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 p-3.5 space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase text-rose-600 dark:text-rose-300">
                      Missed Clues ({rainMissed.length})
                    </p>
                    {rainMissed.slice(0, 4).map((m) => (
                      <p key={m.id} className="text-xs text-slate-700 dark:text-slate-200 truncate">
                        • {m.prompt} →{" "}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {m.options[m.correctIndex]}
                        </strong>
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRainVoiceOn((v) => !v)}
                  className="h-9 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {rainVoiceOn ? <Volume2 className="h-3.5 w-3.5 text-indigo-500" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {rainVoiceOn ? "Voice ON" : "Muted"}
                </button>

                {!rainFinished && (
                  <button
                    type="button"
                    onClick={() => setRainPaused((p) => !p)}
                    className="h-9 px-3.5 rounded-lg bg-[#0F172A] dark:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {rainPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {rainPaused ? "Resume" : "Pause"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 4: QUIZ (8 COLS MCQ CARD + 4 COLS QUESTION PALETTE, EQUAL 540px HEIGHT) ── */}
        {step === "quiz" && currentQuiz && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[540px] items-stretch">
            {/* Left 8 Cols: Question & Options */}
            <div className="lg:col-span-8 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col overflow-hidden min-h-[420px]">
              <div className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between shrink-0">
                <span className="rounded-md bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 text-xs font-bold">
                  Question {quizIdx + 1} of {pack.quiz.length}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Single Correct Choice
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white leading-snug">
                  {currentQuiz.question}
                </h2>

                <div className="space-y-2.5">
                  {currentQuiz.options.map((opt, i) => {
                    const isSelected = currentQuizSelected === i;
                    const isCorrect = i === currentQuiz.correctIndex;
                    let cls =
                      "bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/80 hover:border-indigo-500 text-slate-800 dark:text-slate-100";
                    if (currentQuizSelected !== null) {
                      if (isCorrect) {
                        cls =
                          "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200";
                      } else if (isSelected) {
                        cls =
                          "bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200";
                      } else {
                        cls =
                          "bg-slate-50/40 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-800 text-slate-400";
                      }
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={currentQuizSelected !== null}
                        onClick={() => handleQuizSelect(i)}
                        className={`w-full text-left px-4 py-3 rounded-xl border font-semibold text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="h-6 w-6 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center shrink-0">
                            {OPTION_LETTERS[i] || i + 1}
                          </span>
                          <span>{opt}</span>
                        </span>
                        {currentQuizSelected !== null && isCorrect && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        )}
                        {currentQuizSelected !== null && isSelected && !isCorrect && (
                          <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {currentQuizSelected !== null && currentQuiz.explanation && (
                  <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border-l-[3px] border-indigo-500 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {currentQuiz.explanation}
                  </div>
                )}
              </div>

              <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  disabled={quizIdx === 0}
                  onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
                  className="h-10 px-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="h-10 px-5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {quizIdx < pack.quiz.length - 1 ? "Next Question" : "Finish & Review"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right 4 Cols: Exam Question Palette & Live Score */}
            <div className="lg:col-span-4 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between overflow-hidden min-h-[320px]">
              <div className="p-5 space-y-5">
                <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/20 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                      Current Score
                    </p>
                    <p className="text-2xl font-black text-[#0F172A] dark:text-white mt-0.5">
                      {quizScore} / {pack.quiz.length}
                    </p>
                  </div>
                  <Trophy className="h-8 w-8 text-indigo-500/70" />
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Question Navigator
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {pack.quiz.map((q, i) => {
                      const ans = quizAnswers[q.id];
                      const answered = ans !== undefined;
                      const right = answered && ans === q.correctIndex;
                      const current = i === quizIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setQuizIdx(i)}
                          className={`h-9 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            current
                              ? "ring-2 ring-indigo-500 border-indigo-500 bg-indigo-600 text-white"
                              : right
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : answered
                              ? "bg-rose-500 border-rose-500 text-white"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => setStep("review")}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  View Summary <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 5: REVIEW (7 COLS REPORT + 5 COLS NEXT PACK, EQUAL 540px HEIGHT) ── */}
        {step === "review" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[540px] items-stretch">
            {/* Left 7 Cols: Performance Breakdown & Weak Spots */}
            <div className="lg:col-span-7 h-full rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xs p-6 flex flex-col justify-between overflow-y-auto min-h-[380px] space-y-5">
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Micro-Topic Report
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#0F172A] dark:text-white mt-1">
                    Your Performance Breakdown
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 p-3.5">
                    <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      Listen
                    </p>
                    <p className="text-xl font-black text-[#0F172A] dark:text-white mt-1">
                      {listenedSlides.size}/{pack.slides.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 p-3.5">
                    <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                      Flashcards
                    </p>
                    <p className="text-xl font-black text-[#0F172A] dark:text-white mt-1">
                      {rememberedIds.size}/{pack.flashcards.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 p-3.5">
                    <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                      Word Rain
                    </p>
                    <p className="text-xl font-black text-[#0F172A] dark:text-white mt-1">
                      {rainScore} pts
                    </p>
                  </div>
                  <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 p-3.5">
                    <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                      Quiz
                    </p>
                    <p className="text-xl font-black text-[#0F172A] dark:text-white mt-1">
                      {quizScore}/{pack.quiz.length}
                    </p>
                  </div>
                </div>

                {missedCardIds.size > 0 || quizMissedIds.length > 0 ? (
                  <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 p-4 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                      Items to Revise Again
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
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
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-300">
                    Zero missed items recorded in this session — solid work!
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    resetFlashcards();
                    setStep("flashcards");
                  }}
                  className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Redo Cards
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetWordRain();
                    setStep("word-rain");
                  }}
                  className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CloudRain className="h-3.5 w-3.5" /> Replay Rain
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetQuiz();
                    setStep("quiz");
                  }}
                  className="h-9 px-3.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" /> Retake Quiz
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Next Micro-Topic Pack CTA Card */}
            <div className="lg:col-span-5 h-full rounded-2xl bg-[#0F172A] text-white border border-slate-800 p-6 flex flex-col justify-between min-h-[300px]">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 text-rose-300 px-2.5 py-1 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5" /> Keep Momentum Going
                </span>
                {nextPack ? (
                  <>
                    <p className="text-xs text-slate-400">Up Next in Micro-Topic Packs</p>
                    <h3 className="font-serif text-2xl font-bold leading-snug text-white">
                      {nextPack.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {nextPack.slides.length} voice slides · {nextPack.flashcards.length}{" "}
                      flashcards · {nextPack.quiz.length} exam MCQs (~{nextPack.estimatedMinutes}{" "}
                      min)
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="font-serif text-2xl font-bold leading-snug text-white">
                      You&apos;ve Reached the End of This Pack List!
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Return to the Micro-Topic Packs library or continue your video lessons on the
                      Dashboard.
                    </p>
                  </>
                )}
              </div>

              <div className="space-y-2.5 pt-4">
                {nextPack && (
                  <Link
                    href={`/packs/${nextPack.slug}`}
                    className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    Start Next Pack <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  href="/packs"
                  className="w-full h-10 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center transition-colors"
                >
                  Back to All Micro-Packs
                </Link>
              </div>
            </div>
          </div>
        )}

        {pack.footnote && (
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-4xl leading-relaxed px-1">
            {pack.footnote}
          </p>
        )}
      </div>
    </div>
  );
}
