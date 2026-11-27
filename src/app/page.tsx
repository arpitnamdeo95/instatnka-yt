"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  Layers,
  CheckCircle2,
  Clock,
  Globe,
  Award,
  ArrowRight,
  Sparkles,
  Check,
  Play,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { SceneContainer } from "@/components/3d/SceneContainer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";

export default function HomePage() {
  const { t } = useLocale();

  const features = [
    {
      icon: FileText,
      title: t("home.features.pdfs.title"),
      desc: t("home.features.pdfs.desc"),
      color: "from-indigo-500 to-violet-600",
    },
    {
      icon: Layers,
      title: t("home.features.flashcards.title"),
      desc: t("home.features.flashcards.desc"),
      color: "from-teal-400 to-emerald-600",
    },
    {
      icon: CheckCircle2,
      title: t("home.features.quizzes.title"),
      desc: t("home.features.quizzes.desc"),
      color: "from-amber-400 to-orange-500",
    },
    {
      icon: Clock,
      title: t("home.features.mocks.title"),
      desc: t("home.features.mocks.desc"),
      color: "from-sky-400 to-blue-600",
    },
    {
      icon: Globe,
      title: t("home.features.gk.title"),
      desc: t("home.features.gk.desc"),
      color: "from-teal-500 to-cyan-600",
    },
    {
      icon: Award,
      title: t("home.features.certificates.title"),
      desc: t("home.features.certificates.desc"),
      color: "from-amber-500 to-yellow-500",
    },
  ];

  return (
    <div className="relative min-h-screen text-white">
      {/* 3D Scroll-Driven Canvas (with automatic 2D fallback) */}
      <SceneContainer />

      {/* HTML Content Layered Over 3D Scene (SEO & Accessibility first) */}
      <div className="relative z-10">
        {/* SCENE 1: HERO */}
        <section className="mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6">
          <div className="max-w-2xl space-y-6">
            <Badge variant="teal" className="bg-teal-500/20 text-teal-200 border-teal-400/30 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              {t("home.heroBadge")}
            </Badge>

            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl leading-[1.1] drop-shadow-sm">
              {t("home.heroTitle")}
            </h1>

            <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
              {t("home.heroSubtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/login">
                <Button variant="teal" size="lg" className="w-full sm:w-auto">
                  {t("home.heroCta")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/practice">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {t("home.heroSecondary")}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 text-xs sm:text-sm text-slate-300">
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#14B8A6]" /> 7-Day Free Trial
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#14B8A6]" /> English & हिंदी
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#14B8A6]" /> Works on slow 4G
              </span>
            </div>
          </div>
        </section>

        {/* SCENE 2: FEATURES IN MOTION */}
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              {t("home.scene2Title")}
            </h2>
            <p className="text-slate-300 text-base sm:text-lg">
              {t("home.scene2Subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className="glass-dark rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feat.color} text-white shadow-lg`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SCENE 3: STATION PRICING */}
        <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              {t("home.pricingTitle")}
            </h2>
            <p className="text-slate-300">{t("home.pricingSubtitle")}</p>
          </div>

          <div className="mx-auto max-w-md glass-dark rounded-3xl p-8 border border-[#14B8A6]/40 shadow-2xl shadow-indigo-500/20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold uppercase tracking-wider text-[#14B8A6]">
                {t("home.yearlyPlan")}
              </span>
              <Badge variant="amber" className="bg-amber-400/20 text-amber-200 border-amber-400/30">
                Best Value
              </Badge>
            </div>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="font-display text-5xl font-extrabold text-white">₹449</span>
              <span className="text-slate-300 text-base">{t("home.perYear")}</span>
            </div>

            <ul className="space-y-3 text-sm text-slate-200 mb-8">
              {[
                "All YouTube Class Quizzes & Explanations",
                "5-Box Leitner Flashcards (EN & HI)",
                "Downloadable PDF Notes",
                "Daily 10-Question Current Affairs + Streak",
                "Full SSC & Railway Mock Tests + Certificates",
                "Weak Topic Mistake Diagnostics",
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#14B8A6] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link href="/pricing" className="block">
              <Button variant="teal" size="lg" className="w-full">
                {t("home.heroCta")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* SCENE 4: FINAL CTA */}
        <section className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
          <div className="glass-dark rounded-3xl p-8 sm:p-12 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              {t("home.ctaFinalTitle")}
            </h2>
            <p className="text-slate-300 max-w-lg mx-auto">
              {t("home.ctaFinalDesc")}
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/login">
                <Button variant="primary" size="lg">
                  {t("home.heroCta")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
