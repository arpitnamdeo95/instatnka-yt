"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Crown,
  Headphones,
  Layers,
  LogIn,
  MessageCircle,
  Play,
  Sparkles,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { microgkConfig } from "@/config/microgk";
import { useAuth } from "@/lib/auth-context";
import { DEMO_SINGLE_COURSE, type SingleCourseData } from "@/lib/course-data";
import { trackMetaEvent } from "@/lib/meta";
import { InteractiveFlashcardShowcase } from "@/components/sales/InteractiveFlashcardShowcase";
import { HomeMiniQuiz } from "@/components/sales/HomeMiniQuiz";
import { CheckoutModal } from "@/components/sales/CheckoutModal";
import { ConsentBanner } from "@/components/sales/ConsentBanner";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  const { user } = useAuth();
  const [course, setCourse] = useState<SingleCourseData>(DEMO_SINGLE_COURSE);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    fetch("/api/course/catalog", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.course) {
          setCourse(d.course);
        }
      })
      .catch(() => {});
  }, []);

  const activePriceInr = course.priceInr;

  const openCheckout = () => {
    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F6F0E3] dark:bg-[#0E1C17] text-[#14382C] dark:text-[#F6F0E3] pb-16 transition-colors overflow-x-clip">
      {/* 1. ABOUT MICROGK HERO (NO BUY/ENROLL IN FRONT) */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 pt-10 sm:pt-14 pb-8">
        <div className="rounded-[32px] bg-[#14382C] text-[#F6F0E3] p-6 sm:p-10 lg:p-12 shadow-lg space-y-6">
          <div className="space-y-3.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6A63A] text-[#14382C] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" /> {microgkConfig.brandName} · Kerala PSC 2026
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
              A modern mobile E-Book built for Kerala PSC revision.
            </h1>
            <p className="text-base sm:text-lg text-[#F6F0E3]/85 leading-relaxed">
              {microgkConfig.brandName} turns bulky 2026 Kerala PSC current affairs into short,
              swipeable 9:16 study packs — complete with hands-free voice listen mode, flashcards,
              quick quizzes, and strong/weak area analysis. No heavy PDFs, no clutter — just 10
              focused minutes a day on your phone.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={`/try/${microgkConfig.defaultModuleSlug}`}>
              <Button
                variant="primary"
                size="lg"
                className="min-h-[50px] px-6 text-base font-bold"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Free Sample
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <Link
              href="/login?mode=guest"
              className="min-h-[50px] px-5 rounded-2xl border border-[#F6F0E3]/25 bg-white/10 hover:bg-white/15 text-[#F6F0E3] text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors"
            >
              Explore in Guest Mode
            </Link>

            <Link href={user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/login"}>
              <Button
                variant="outline"
                size="lg"
                className="min-h-[50px] bg-[#F6F0E3] text-[#14382C] border-transparent hover:bg-white text-base font-bold"
              >
                <LogIn className="h-4 w-4 text-[#A54B22]" />
                {user ? "Go to Dashboard" : "Sign In"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS MICROGK? — CLEAR 4-PILLAR OVERVIEW */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 pb-10">
        <div className="rounded-3xl bg-white dark:bg-[#142620] border border-[#14382C]/12 dark:border-white/10 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
              What is {microgkConfig.brandName}?
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14382C] dark:text-white leading-snug">
              Everything you need to remember Kerala PSC facts — in one calm app.
            </h2>
            <p className="text-sm sm:text-base text-[#14382C]/80 dark:text-slate-300 leading-relaxed">
              Designed for busy learners preparing for Kerala PSC LDC, Degree Level, and Plus Two
              exams. Every topic is broken into four simple steps so you learn once and retain it
              till exam day.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: BookOpen,
                title: "9:16 Mobile E-Book Packs",
                desc: "Clean, swipeable vertical cards formatted specifically for phone screens — read comfortably without zooming or scrolling long PDFs.",
              },
              {
                icon: Headphones,
                title: "Hands-Free Listen Mode",
                desc: "Clear Indian voice narration reads every card aloud so you can revise effortlessly while travelling or managing daily work.",
              },
              {
                icon: Layers,
                title: "Flashcards, Word Rain & Quizzes",
                desc: "Test your memory right after reading with instant-feedback MCQs, flip flashcards, and fast-paced Word Rain drills.",
              },
              {
                icon: BarChart3,
                title: "3 & 7-Day Revision + Weak Analysis",
                desc: "See your strong and weak Kerala PSC topics automatically, with smart reminders to revisit missed questions at the right time.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#F6F0E3]/70 dark:bg-white/5 border border-[#14382C]/10 dark:border-white/10 p-4 sm:p-5 flex items-start gap-3.5"
                >
                  <span className="h-10 w-10 rounded-xl bg-[#14382C] text-[#E6A63A] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-[#14382C] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#14382C]/75 dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. EXPERIENCE IT NOW — INTERACTIVE TRY-IT STAGE */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10 pb-12">
        {/* Quick 1-Tap Interactive Launchers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/packs"
            className="group rounded-3xl bg-white dark:bg-[#142620] border border-[#14382C]/12 dark:border-white/10 p-5 sm:p-6 flex items-center justify-between gap-4 shadow-xs hover:border-[#A54B22] transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <span className="h-12 w-12 rounded-2xl bg-[#14382C] text-[#E6A63A] flex items-center justify-center shrink-0">
                <BookOpen className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
                  2 Packs Free
                </p>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#14382C] dark:text-white">
                  Try 9:16 Micro-Packs
                </h2>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[#A54B22] group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>

          <Link
            href={`/try/${microgkConfig.defaultModuleSlug}`}
            className="group rounded-3xl bg-[#ECE4D0] dark:bg-[#142620] border border-[#14382C]/12 dark:border-white/10 p-5 sm:p-6 flex items-center justify-between gap-4 shadow-xs hover:border-[#A54B22] transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <span className="h-12 w-12 rounded-2xl bg-[#A54B22] text-[#F6F0E3] flex items-center justify-center shrink-0">
                <Play className="h-5 w-5 fill-current ml-0.5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
                  No Login Needed
                </p>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#14382C] dark:text-white">
                  Start 1-Minute Sample
                </h2>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[#A54B22] group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>
        </div>

        {/* Interactive Live Mini Quiz */}
        <div id="quiz">
          <HomeMiniQuiz onEnrollClick={openCheckout} />
        </div>

        {/* Interactive Flashcards Flip Experience */}
        <div>
          <InteractiveFlashcardShowcase />
        </div>
      </section>

      {/* 3. SIMPLE PRICING CARD */}
      <section id="buy" className="mx-auto max-w-2xl px-4 sm:px-6 pt-2 pb-8">
        <div className="rounded-[30px] bg-white dark:bg-[#142620] border-2 border-[#14382C]/15 dark:border-white/12 p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#14382C]/10 dark:border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
                <Crown className="h-3.5 w-3.5" /> Full Access Pass
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14382C] dark:text-white mt-1">
                {course.title}
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-serif text-4xl font-bold text-[#14382C] dark:text-white leading-none">
                ₹{activePriceInr}
              </p>
              {course.originalPriceInr > activePriceInr && (
                <p className="text-sm line-through text-slate-400 mt-1">
                  ₹{course.originalPriceInr}
                </p>
              )}
              <p className="text-xs font-semibold text-[#A54B22] mt-0.5">1 full year access</p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base text-[#14382C]/85 dark:text-slate-200">
            {[
              "All 9:16 Micro-Topic Packs",
              "Hands-Free Neural Voice Mode",
              "Flashcards, Word Rain & Quizzes",
              "Strong & Weak Area Analysis",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5 font-medium">
                <span className="h-5 w-5 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              onClick={openCheckout}
              className="w-full sm:flex-1 min-h-[52px] text-base font-bold"
            >
              Unlock Full Access — ₹{activePriceInr}/year
              <ArrowRight className="h-4 w-4" />
            </Button>

            <a
              href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
                "Hi, I have a question about microGK."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[52px] px-5 rounded-2xl bg-[#ECE4D0] dark:bg-white/10 text-[#14382C] dark:text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E2D7BD] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              WhatsApp Help
            </a>
          </div>
        </div>
      </section>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        courseId={course.id}
        courseTitle={course.title}
        priceInr={activePriceInr}
        originalPriceInr={course.originalPriceInr}
      />
      <ConsentBanner />
    </div>
  );
}
