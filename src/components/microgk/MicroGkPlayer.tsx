"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  X,
} from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import type { MicroGkModule, MicroGkQuestion } from "@/lib/microgk-seed";
import {
  getOrCreateGuestState,
  markModuleCompleted,
  recordGuestAnswer,
  recordGuestRecall,
} from "@/lib/microgk-guest";
import {
  captureMicroGkUtms,
  getStoredMicroGkUtms,
  trackMicroGkEvent,
} from "@/lib/microgk-tracking";
import { MicroGkVisual } from "@/components/microgk/MicroGkVisual";
import { MicroGkTopicsView } from "@/components/microgk/MicroGkTopicsView";

type FlowStage = "question" | "answer" | "recall" | "result" | "topics";

interface MicroGkPlayerProps {
  module: MicroGkModule;
  questions: MicroGkQuestion[];
}

export function MicroGkPlayer({ module, questions }: MicroGkPlayerProps) {
  const sampleQuestions = questions.slice(0, microgkConfig.freeQuestionLimit);
  const totalQuestions = sampleQuestions.length;

  const [stage, setStage] = useState<FlowStage>("question");
  const [qIdx, setQIdx] = useState(0);
  const [selectedByQ, setSelectedByQ] = useState<Record<string, number>>({});

  // Recall check state (no options -> Show answer -> I knew it / I missed it)
  const [recallIdx, setRecallIdx] = useState(0);
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [recallResults, setRecallResults] = useState<Record<string, "knew" | "missed">>({});

  // Touch swipe tracking
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    // Initialize anonymous guest ID, capture UTMs, and fire landing events once
    getOrCreateGuestState();
    captureMicroGkUtms();
    trackMicroGkEvent({
      eventName: "PageView",
      moduleSlug: module.slug,
      dedupKey: `pv_${module.slug}`,
    });
    trackMicroGkEvent({
      eventName: "ViewContent",
      moduleSlug: module.slug,
      dedupKey: `vc_${module.slug}`,
    });
  }, [module.slug]);

  if (totalQuestions === 0) {
    return (
      <div
        className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6"
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <div className="w-full max-w-[440px] rounded-3xl bg-[#ECE4D0] p-6 text-center space-y-3">
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            No questions published yet
          </h1>
          <p className="text-base text-[#14382C]/75">
            This module is waiting for verified questions to be imported in Admin.
          </p>
        </div>
      </div>
    );
  }

  const currentQuestion = sampleQuestions[qIdx];
  const selectedOption = selectedByQ[currentQuestion.id];
  const hasAnswered = selectedOption !== undefined;
  const isCorrect = hasAnswered && selectedOption === currentQuestion.correctIndex;

  // Progress dots: 2 dots per question (Question + Answer) + Recall + Result
  const totalDots = totalQuestions * 2 + 2;
  const activeDotIndex =
    stage === "question"
      ? qIdx * 2
      : stage === "answer"
      ? qIdx * 2 + 1
      : stage === "recall"
      ? totalQuestions * 2
      : totalQuestions * 2 + 1;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnswered) return;
    const correct = optionIdx === currentQuestion.correctIndex;
    setSelectedByQ((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
    const updated = recordGuestAnswer(currentQuestion.id, optionIdx, correct);
    if (qIdx === 0) {
      trackMicroGkEvent({
        eventName: "AnsweredQ1",
        moduleSlug: module.slug,
        dedupKey: `q1_${module.slug}`,
      });
    }
    fetch("/api/microgk/guest/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anonId: updated.anonId,
        questionId: currentQuestion.id,
        selectedOption: optionIdx,
        isCorrect: correct,
        utm: getStoredMicroGkUtms(),
      }),
    }).catch(() => {});
  };

  const handleNextFromQuestion = () => {
    if (!hasAnswered) return;
    setStage("answer");
  };

  const handleNextFromAnswer = () => {
    if (qIdx < totalQuestions - 1) {
      setQIdx((i) => i + 1);
      setStage("question");
    } else {
      setRecallIdx(0);
      setRecallRevealed(false);
      setStage("recall");
    }
  };

  const handleRecallGrade = (status: "knew" | "missed") => {
    const q = sampleQuestions[recallIdx];
    if (!q) return;
    setRecallResults((prev) => ({ ...prev, [q.id]: status }));
    const updated = recordGuestRecall(q.id, status);
    fetch("/api/microgk/guest/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anonId: updated.anonId,
        questionId: q.id,
        recallStatus: status,
      }),
    }).catch(() => {});

    if (recallIdx < totalQuestions - 1) {
      setRecallIdx((i) => i + 1);
      setRecallRevealed(false);
    } else {
      markModuleCompleted(module.slug);
      trackMicroGkEvent({
        eventName: "SampleCompleted",
        moduleSlug: module.slug,
        dedupKey: `sc_${module.slug}`,
      });
      setStage("result");
    }
  };

  const handleRestart = () => {
    setQIdx(0);
    setSelectedByQ({});
    setRecallIdx(0);
    setRecallRevealed(false);
    setRecallResults({});
    setStage("question");
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    touchStartX.current = null;
    if (diff > 50) {
      if (stage === "question" && hasAnswered) handleNextFromQuestion();
      else if (stage === "answer") handleNextFromAnswer();
    } else if (diff < -50) {
      if (stage === "answer") setStage("question");
    }
  };

  if (stage === "topics") {
    return <MicroGkTopicsView onRestartFreeModule={handleRestart} />;
  }

  const recallQuestion = sampleQuestions[recallIdx];
  const correctQuestions = sampleQuestions.filter(
    (q) => selectedByQ[q.id] === q.correctIndex
  );
  const missedQuestions = sampleQuestions.filter(
    (q) => selectedByQ[q.id] !== q.correctIndex
  );

  const qNumberPadded = String(qIdx + 1).padStart(2, "0");

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex flex-col justify-between"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <div className="mx-auto w-full max-w-[440px] flex-1 flex flex-col justify-between">
        {/* ═══════════════ STAGE 1: QUESTION CARD ═══════════════ */}
        {stage === "question" && (
          <div className="flex-1 flex flex-col">
            {/* Deep Green Header matching PDF */}
            <header className="rounded-b-[28px] bg-[#14382C] text-[#F6F0E3] px-5 pt-5 pb-6 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wider uppercase">
                <span className="text-[#E6A63A]">{currentQuestion.periodLabel}</span>
                <span className="text-[#A9C4AA] normal-case font-medium tracking-normal">
                  Free sample. No login.
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <h1
                  className="text-[28px] font-bold leading-none"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  Question <span className="text-[#E6A63A]">{qNumberPadded}</span>
                </h1>
                <span className="text-sm font-medium text-[#A9C4AA]">
                  {qIdx + 1} / {totalQuestions}
                </span>
              </div>

              {/* Thin Progress Bar */}
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#A9C4AA] transition-all duration-200"
                  style={{ width: `${Math.round(((qIdx + 1) / totalQuestions) * 100)}%` }}
                />
              </div>
            </header>

            {/* Cream Body */}
            <div className="flex-1 px-5 py-7 flex flex-col justify-between gap-6">
              <p
                className="text-[22px] font-semibold leading-snug text-[#14382C]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {currentQuestion.questionText}
              </p>

              <div className="space-y-3">
                <p className="text-sm text-[#14382C]/70 font-medium">
                  {hasAnswered
                    ? isCorrect
                      ? "Right answer. Tap below to read the facts."
                      : `Not quite. The correct answer is ${currentQuestion.options[currentQuestion.correctIndex]}.`
                    : "Tap your answer"}
                </p>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isPicked = selectedOption === idx;
                    const isRightOpt = idx === currentQuestion.correctIndex;

                    let cardCls =
                      "bg-[#ECE4D0] border-transparent text-[#14382C] hover:border-[#14382C]/30";
                    let badgeCls =
                      "bg-[#F6F0E3] border-[#14382C]/25 text-[#14382C]";

                    if (hasAnswered) {
                      if (isRightOpt) {
                        cardCls =
                          "bg-[#A9C4AA]/40 border-[#14382C] text-[#14382C]";
                        badgeCls = "bg-[#14382C] border-[#14382C] text-[#F6F0E3]";
                      } else if (isPicked) {
                        cardCls =
                          "bg-[#F5DDD1] border-[#A54B22] text-[#A54B22]";
                        badgeCls = "bg-[#A54B22] border-[#A54B22] text-[#F6F0E3]";
                      } else {
                        cardCls =
                          "bg-[#ECE4D0]/60 border-transparent text-[#14382C]/50";
                        badgeCls =
                          "bg-[#F6F0E3]/70 border-[#14382C]/15 text-[#14382C]/50";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full min-h-[54px] rounded-2xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer disabled:cursor-default ${cardCls}`}
                      >
                        <span className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`h-8 w-8 rounded-full border text-sm font-semibold flex items-center justify-center shrink-0 ${badgeCls}`}
                          >
                            {hasAnswered && isRightOpt ? (
                              <Check className="h-4 w-4" />
                            ) : hasAnswered && isPicked && !isRightOpt ? (
                              <X className="h-4 w-4" />
                            ) : (
                              letter
                            )}
                          </span>
                          <span className="text-base font-medium leading-snug">{opt}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <button
                    type="button"
                    onClick={handleNextFromQuestion}
                    className="w-full min-h-[52px] mt-2 rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    See answer &amp; facts <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════ STAGE 2: ANSWER CARD ═══════════════ */}
        {stage === "answer" && (
          <div className="flex-1 flex flex-col">
            <header className="rounded-b-[28px] bg-[#14382C] text-[#F6F0E3] px-5 pt-5 pb-6 space-y-2.5">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#E6A63A]">
                ANSWER · QUESTION {qNumberPadded}
              </p>
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-full bg-[#A9C4AA] text-[#14382C] flex items-center justify-center shrink-0">
                  <Check className="h-5 w-5 stroke-[2.5]" />
                </span>
                <h1
                  className="text-2xl font-bold leading-snug"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  {currentQuestion.options[currentQuestion.correctIndex]}
                </h1>
              </div>
            </header>

            <div className="flex-1 px-5 py-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                {/* Optional visual — card remains complete even if omitted */}
                <MicroGkVisual
                  visualKind={currentQuestion.visualKind}
                  imageUrl={currentQuestion.imageUrl}
                  caption={currentQuestion.imageCaption}
                />

                {/* Related Facts */}
                <section className="space-y-2.5">
                  <h2 className="text-xs font-bold tracking-widest uppercase text-[#A54B22]">
                    Related Facts
                  </h2>
                  <ul className="space-y-2.5">
                    {currentQuestion.facts.slice(0, 3).map((fact, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-base leading-relaxed text-[#14382C]">
                        <span className="mt-2.5 h-2 w-2 rounded-full bg-[#E6A63A] shrink-0" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Don't confuse note */}
                {currentQuestion.confusionNote && (
                  <div className="rounded-2xl bg-[#F5DDD1] px-4 py-3.5 flex items-start gap-3 text-[#A54B22]">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <p className="text-base leading-snug">
                      <strong className="font-semibold">Don&apos;t confuse:</strong>{" "}
                      {currentQuestion.confusionNote}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextFromAnswer}
                className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {qIdx < totalQuestions - 1 ? "Next question" : "Start recall check"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ STAGE 3: RECALL CHECK (NO OPTIONS) ═══════════════ */}
        {stage === "recall" && recallQuestion && (
          <div className="flex-1 flex flex-col">
            <header className="rounded-b-[28px] bg-[#E6A63A] text-[#14382C] px-5 pt-5 pb-6 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold tracking-wider uppercase">
                <span>NO OPTIONS</span>
                <span>
                  {recallIdx + 1} / {totalQuestions}
                </span>
              </div>
              <h1
                className="text-3xl font-bold leading-tight"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Recall check
              </h1>
              <p className="text-base text-[#14382C]/85 leading-snug">
                Say the answer out loud or write it down. The effort of recalling is what makes it stick.
              </p>
            </header>

            <div className="flex-1 px-5 py-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl bg-[#ECE4D0] p-5 space-y-5">
                <div className="flex items-start gap-3">
                  <span
                    className="text-xl font-bold text-[#A54B22] leading-snug"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    {recallIdx + 1}
                  </span>
                  <p className="text-lg font-semibold leading-snug text-[#14382C]">
                    {recallQuestion.recallPrompt || recallQuestion.questionText}
                  </p>
                </div>

                {!recallRevealed ? (
                  <div className="border-t border-dashed border-[#14382C]/30 pt-4">
                    <p className="text-sm text-[#14382C]/65">
                      Think of the answer before revealing.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#A9C4AA]/40 border border-[#14382C]/20 p-4 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#14382C]/70">
                      Answer
                    </p>
                    <p
                      className="text-xl font-bold text-[#14382C]"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {recallQuestion.options[recallQuestion.correctIndex]}
                    </p>
                    {recallQuestion.facts[0] && (
                      <p className="text-sm text-[#14382C]/80 pt-1">
                        {recallQuestion.facts[0]}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                {!recallRevealed ? (
                  <button
                    type="button"
                    onClick={() => setRecallRevealed(true)}
                    className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold transition-colors cursor-pointer"
                  >
                    Show answer
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleRecallGrade("missed")}
                      className="min-h-[52px] rounded-2xl bg-[#F5DDD1] border border-[#A54B22]/30 text-[#A54B22] text-base font-semibold transition-colors cursor-pointer"
                    >
                      I missed it
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecallGrade("knew")}
                      className="min-h-[52px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold transition-colors cursor-pointer"
                    >
                      I knew it
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════ STAGE 4: RESULT SCREEN ═══════════════ */}
        {stage === "result" && (
          <div className="flex-1 flex flex-col">
            <header className="rounded-b-[28px] bg-[#14382C] text-[#F6F0E3] px-5 pt-5 pb-6 space-y-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#E6A63A]">
                SAMPLE COMPLETE
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <h1
                  className="text-3xl font-bold"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  Your score
                </h1>
                <span
                  className="text-3xl font-bold text-[#E6A63A]"
                  style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                >
                  {correctQuestions.length} / {totalQuestions}
                </span>
              </div>
              <p className="text-sm text-[#A9C4AA]">
                Recall check:{" "}
                {Object.values(recallResults).filter((r) => r === "knew").length} /{" "}
                {totalQuestions} remembered without options
              </p>
            </header>

            <div className="flex-1 px-5 py-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                {/* Correct list */}
                {correctQuestions.length > 0 && (
                  <section className="space-y-2">
                    <h2 className="text-xs font-bold tracking-widest uppercase text-[#14382C]/70">
                      Correct ({correctQuestions.length})
                    </h2>
                    <div className="space-y-2">
                      {correctQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-2xl bg-[#A9C4AA]/35 border border-[#14382C]/15 px-4 py-3 space-y-0.5"
                        >
                          <p className="text-base font-semibold text-[#14382C]">
                            {q.options[q.correctIndex]}
                          </p>
                          <p className="text-sm text-[#14382C]/75">{q.questionText}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Missed list */}
                {missedQuestions.length > 0 && (
                  <section className="space-y-2">
                    <h2 className="text-xs font-bold tracking-widest uppercase text-[#A54B22]">
                      Missed ({missedQuestions.length})
                    </h2>
                    <div className="space-y-2">
                      {missedQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-2xl bg-[#F5DDD1] border border-[#A54B22]/25 px-4 py-3 space-y-0.5"
                        >
                          <p className="text-base font-semibold text-[#A54B22]">
                            {q.options[q.correctIndex]}
                          </p>
                          <p className="text-sm text-[#14382C]/80">{q.questionText}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Revision Schedule Note */}
                <div className="rounded-2xl bg-[#ECE4D0] px-4 py-3.5 flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-[#14382C] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[#14382C]">
                      Revise again in 3 days, then 7 days
                    </p>
                    <p className="text-sm text-[#14382C]/70">
                      Progress is saved on this browser only.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStage("topics")}
                className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] text-[#F6F0E3] text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                See all topics <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ CALM EDITORIAL FOOTER BAR ═══════════════ */}
        <footer className="px-5 py-4 flex items-center justify-between gap-3 border-t border-[#14382C]/10">
          <span
            className="text-base font-bold tracking-tight"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            <span className="text-[#14382C]">{microgkConfig.brandPrefix}</span>
            <span className="text-[#A54B22]">{microgkConfig.brandAccent}</span>
          </span>

          {/* Thin progress dots */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalDots }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all duration-150"
                style={{
                  width: i === activeDotIndex ? 20 : 6,
                  backgroundColor:
                    i === activeDotIndex
                      ? "#14382C"
                      : i < activeDotIndex
                      ? "#A9C4AA"
                      : "#C5B58B",
                }}
              />
            ))}
          </div>

          <span className="text-xs font-medium text-[#14382C]/70">
            {stage === "question"
              ? hasAnswered
                ? "Swipe →"
                : "Tap A–D"
              : stage === "answer"
              ? "Swipe →"
              : stage === "recall"
              ? "Recall"
              : "Done"}
          </span>
        </footer>
      </div>
    </div>
  );
}
