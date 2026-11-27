"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  ArrowRight,
  CirclePlay,
  Languages,
  Check,
  BookOpen,
  Flame,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_CLASSES, DEMO_QUESTIONS, DEMO_TOPICS } from "@/lib/demo-data";
import { SceneContainer } from "@/components/3d/SceneContainer";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";

export default function HomePage() {
  const { locale, toggleLocale, t } = useLocale();
  const sampleQ = DEMO_QUESTIONS[0];
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);

  const features = [
    {
      icon: FileText,
      title: t("home.features.pdfs.title"),
      desc: t("home.features.pdfs.desc"),
      tag: "Watermarked",
      iconBg: "bg-forest text-cream-2",
    },
    {
      icon: Layers,
      title: t("home.features.flashcards.title"),
      desc: t("home.features.flashcards.desc"),
      tag: "5-Box Leitner",
      iconBg: "bg-peacock text-cream-2",
    },
    {
      icon: CheckCircle2,
      title: t("home.features.quizzes.title"),
      desc: t("home.features.quizzes.desc"),
      tag: "EN + हिंदी",
      iconBg: "bg-terracotta text-cream-2",
    },
    {
      icon: Clock,
      title: t("home.features.mocks.title"),
      desc: t("home.features.mocks.desc"),
      tag: "Negative Marking",
      iconBg: "bg-plum text-white",
    },
    {
      icon: Flame,
      title: t("home.features.gk.title"),
      desc: t("home.features.gk.desc"),
      tag: "IST Midnight",
      iconBg: "bg-gold text-forest",
    },
    {
      icon: Award,
      title: t("home.features.certificates.title"),
      desc: t("home.features.certificates.desc"),
      tag: "Verified Code",
      iconBg: "bg-forest-2 text-cream-2",
    },
  ];

  const exams = ["SSC CGL", "SSC CHSL", "RRB NTPC", "RRB Group D", "State PSC", "Delhi Police"];

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* SECTION 1: HERO */}
      <section className="relative overflow-hidden bg-cream bg-editorial-dots pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
        <span aria-hidden="true" className="hidden sm:block absolute top-14 left-10 w-3.5 h-3.5 rounded-full bg-gold/80" />
        <span aria-hidden="true" className="hidden sm:block absolute bottom-24 left-1/2 w-3 h-3 bg-terracotta/70 rotate-45" />
        <span aria-hidden="true" className="hidden lg:block absolute top-24 right-14 w-3 h-3 rounded-full bg-peacock/60" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-terracotta">
                  <span className="inline-block w-7 h-[2px] bg-gold rounded-full shrink-0" aria-hidden="true" />
                  <span>SSC & RAILWAY EXAMS</span>
                </div>
                <button
                  type="button"
                  onClick={toggleLocale}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peacock/10 border border-peacock/25 text-[11px] font-mono uppercase tracking-wider text-peacock hover:bg-peacock/20 transition-colors cursor-pointer"
                >
                  <Languages className="w-3 h-3 text-terracotta" />
                  {locale === "en" ? "हिंदी में पढ़ें" : "Read in English"}
                </button>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] tracking-tight text-forest">
                Master <span className="italic text-terracotta">Current Affairs</span>
                <br />
                visually. Remember for{" "}
                <span className="underline decoration-gold decoration-4 underline-offset-4">
                  life.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                {t("home.heroSubtitle")}
              </p>

              {/* Exam Coverage Pills */}
              <div className="flex flex-wrap gap-2">
                {exams.map((ex) => (
                  <span
                    key={ex}
                    className="rounded-full bg-cream-2 border border-forest/15 px-3 py-1 text-xs font-semibold text-forest"
                  >
                    {ex}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href="/login">
                  <Button variant="primary" size="lg">
                    <span>{t("home.heroCta")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#interactive-demo">
                  <Button variant="outline" size="lg">
                    <CirclePlay className="w-4 h-4 text-terracotta" />
                    <span>Try Live Question</span>
                  </Button>
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 border-t border-forest/12">
                <div className="flex flex-col">
                  <span className="font-serif text-3xl sm:text-4xl leading-none tracking-tight text-forest">
                    <AnimatedCounter target={1000} />
                    <span className="text-terracotta">+</span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] mt-2 text-muted">
                    Visual Topics
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-3xl sm:text-4xl leading-none tracking-tight text-forest">
                    <AnimatedCounter target={10} suffix="k" />
                    <span className="text-peacock">+</span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] mt-2 text-muted">
                    Quiz Questions
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-3xl sm:text-4xl leading-none tracking-tight text-forest">
                    <AnimatedCounter target={2000} />
                    <span className="text-gold">+</span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] mt-2 text-muted">
                    Flashcards
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-3xl sm:text-4xl leading-none tracking-tight text-forest">
                    SSC<span className="text-terracotta">+RRB</span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] mt-2 text-muted">
                    Mock Tests
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Rich 3D Arch Window */}
            <div className="lg:col-span-6">
              <SceneContainer />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE LIVE QUESTION DEMO */}
      <section id="interactive-demo" className="bg-cream-2 border-y border-forest/10 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-peacock">
              <span className="inline-block w-7 h-[2px] bg-gold rounded-full" />
              <span>Interactive Preview</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest leading-tight">
              Test yourself in seconds
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Every YouTube class comes with bilingual MCQs, instant explanations, 5-box Leitner flashcards, and downloadable watermarked PDFs.
            </p>
            <Link href="/practice" className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline">
              Explore all classes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-7 space-y-4 bg-cream border-peacock/20">
              <div className="flex items-center justify-between">
                <Badge variant="violet">
                  <Sparkles className="w-3 h-3" /> Free Sample Question
                </Badge>
                <span className="text-xs font-mono uppercase text-terracotta">
                  Appointments 2026
                </span>
              </div>

              <h3 className="font-serif text-lg sm:text-xl text-forest">
                {locale === "hi" ? sampleQ.text_hi : sampleQ.text_en}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sampleQ.options.map((opt, idx) => {
                  const isAnswered = selectedOpt !== null;
                  const isCorrect = idx === sampleQ.correct_index;
                  const isChosen = selectedOpt === idx;
                  let cls = "border-forest/15 bg-cream-2 hover:border-peacock text-forest";
                  if (isAnswered) {
                    if (isCorrect) cls = "border-emerald-600 bg-emerald-50 text-emerald-950";
                    else if (isChosen) cls = "border-red-400 bg-red-50 text-red-900";
                    else cls = "border-forest/10 bg-cream-2 opacity-60";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOpt(idx)}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${cls}`}
                    >
                      <span>{locale === "hi" ? opt.hi : opt.en}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      {isAnswered && isChosen && !isCorrect && (
                        <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="rounded-xl bg-peacock/10 border border-peacock/20 p-3.5 text-xs text-forest">
                  <strong>{t("quiz.explanation")}:</strong>{" "}
                  {locale === "hi" ? sampleQ.explanation_hi : sampleQ.explanation_en}
                </div>
              )}
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 3: FEATURED CLASSES */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-terracotta">
              Latest Classes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest mt-1">
              Start With Free Preview Classes
            </h2>
          </div>
          <Link href="/practice" className="text-sm font-semibold text-forest hover:text-terracotta flex items-center gap-1">
            View all classes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEMO_CLASSES.map((item) => {
            const topic = DEMO_TOPICS.find((tp) => tp.id === item.topic_id);
            return (
              <Link key={item.id} href={`/c/${item.slug}`}>
                <Card hover className="p-6 flex flex-col justify-between gap-4 h-full">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="violet">
                        {topic ? (locale === "hi" ? topic.name_hi : topic.name_en) : "GK"}
                      </Badge>
                      <span className="text-xs font-mono text-muted">{item.month}</span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl text-forest">
                      {locale === "hi" ? item.title_hi : item.title_en}
                    </h3>
                    <p className="text-sm text-muted">
                      Video class + 5 free preview MCQs + Leitner flashcards + watermarked PDF notes.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-forest/10 text-xs font-bold text-terracotta">
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-peacock" /> Open Class & Free Quiz
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: 6 STUDY MODULES */}
      <section className="bg-cream-2 border-y border-forest/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-peacock">
              Complete Toolkit
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest">
              {t("home.scene2Title")}
            </h2>
            <p className="text-muted text-base">{t("home.scene2Subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <Card key={i} hover className="p-6 bg-cream flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feat.iconBg} shadow-xs`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="amber">{feat.tag}</Badge>
                    </div>
                    <h3 className="font-serif text-xl text-forest mb-1.5">{feat.title}</h3>
                    <p className="text-sm text-muted leading-relaxed">{feat.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: STUDENT SELECTIONS & TESTIMONIALS */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-terracotta">
            Trusted Across India
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-forest">
            Built for Serious SSC &amp; Railway Aspirants
          </h2>
          <p className="text-muted text-base">
            From Patna to Jaipur, students use InstantKA&apos;s bilingual Leitner flashcards and mock tests to retain current affairs effortlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Ankit Sharma",
              exam: "SSC CGL 2025 • Selected (Inspector)",
              quote:
                "The 5-box Leitner flashcards helped me remember every appointment and scheme in both Hindi and English. My GK score jumped from 19 to 38.5!",
              badge: "96.4%ile in Mocks",
            },
            {
              name: "Priya Verma",
              exam: "RRB NTPC • Station Master",
              quote:
                "Every YouTube class immediately had a quiz + watermarked PDF right below it. No more hunting for Telegram PDFs before exam day.",
              badge: "21-Day IST Streak",
            },
            {
              name: "Rohit Yadav",
              exam: "SSC CHSL • Tier-2 Qualifier",
              quote:
                "The Weak Topic report showed I was losing marks in Govt Schemes. One-click fix drills cleared my confusion in two evenings.",
              badge: "449/yr Pass",
            },
          ].map((item) => (
            <Card key={item.name} hover className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <Badge variant="violet">{item.badge}</Badge>
                <p className="text-sm text-ink leading-relaxed italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-forest/10">
                <p className="font-serif text-lg text-forest">{item.name}</p>
                <p className="text-xs font-mono text-peacock">{item.exam}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 6: PRICING */}
      <section className="max-w-5xl mx-auto px-4 py-20 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <h2 className="font-serif text-3xl sm:text-4xl text-forest">
            {t("home.pricingTitle")}
          </h2>
          <p className="text-muted">{t("home.pricingSubtitle")}</p>
        </div>

        <Card className="mx-auto max-w-md p-8 border-2 border-forest bg-cream-2 shadow-[8px_12px_0px_rgba(18,56,41,0.12)]">
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-peacock">
              {t("home.yearlyPlan")}
            </span>
            <Badge variant="amber">Best Value</Badge>
          </div>

          <div className="flex items-baseline gap-2 mb-6">
            <span className="font-serif text-5xl text-forest">₹449</span>
            <span className="text-muted text-base">{t("home.perYear")}</span>
          </div>

          <ul className="space-y-3 text-sm text-ink mb-8">
            {[
              "All YouTube Class Quizzes & Explanations",
              "5-Box Leitner Flashcards (EN & HI)",
              "Watermarked PDF Notes for Offline Study",
              "Daily 10-Question Current Affairs + IST Streak",
              "Full SSC & Railway Mock Tests + Certificates",
              "Weak Topic Diagnostics & 2-Device Access",
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-peacock shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Link href="/pricing" className="block">
            <Button variant="primary" size="lg" className="w-full">
              {t("home.heroCta")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 text-terracotta" />
            7-Day Free Trial • UPI, Cards & Netbanking
          </p>
        </Card>
      </section>
    </div>
  );
}
