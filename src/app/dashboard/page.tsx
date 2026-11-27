"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Flame,
  BookOpen,
  Layers,
  Trophy,
  AlertTriangle,
  Bookmark,
  User,
  TrainFront,
  Globe,
  Sparkles,
  Play,
  ArrowRight,
  CheckCircle2,
  Clock,
  Award,
  FileText,
  TrendingUp,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { DEMO_CLASSES, DEMO_FLASHCARDS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function DashboardPage() {
  const pathname = usePathname();
  const { locale, t, toggleLocale } = useLocale();
  const [dailyDone] = useState(false);

  const sidebarItems = [
    { href: "/dashboard", label: t("common.dashboard"), icon: LayoutDashboard },
    { href: "/daily", label: t("common.dailyQuiz"), icon: Flame, badge: "10 Qs" },
    { href: "/practice", label: t("common.practice"), icon: BookOpen },
    { href: "/flashcards", label: t("common.flashcards"), icon: Layers, badge: "4 Due" },
    { href: "/mock-tests", label: t("common.mockTests"), icon: Trophy },
    { href: "/weak-topics", label: t("common.weakTopics"), icon: AlertTriangle },
    { href: "/saved", label: t("common.saved"), icon: Bookmark },
    { href: "/account", label: t("common.account"), icon: User },
  ];

  const weekDays = [
    { day: "M", done: true },
    { day: "T", done: true },
    { day: "W", done: true },
    { day: "T", done: true },
    { day: "F", done: dailyDone, today: true },
    { day: "S", done: false },
    { day: "S", done: false },
  ];

  const leitnerCounts = [1, 2, 3, 4, 5].map((box) => ({
    box,
    count: DEMO_FLASHCARDS.filter((c) => c.box === box).length,
  }));

  const weakTopics = [
    { name: "National Appointments", accuracy: 53, mistakes: 14 },
    { name: "Govt Schemes 2026", accuracy: 55, mistakes: 9 },
    { name: "Awards & Honours", accuracy: 80, mistakes: 5 },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col md:flex-row">
      {/* Persistent App Sidebar (Desktop) */}
      <aside className="hidden md:flex md:w-64 flex-col bg-[#0A1128] text-slate-300 shrink-0 border-r border-white/10">
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6]">
              <TrainFront className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-bold">
              Instant<span className="text-[#14B8A6]">KA</span>
            </span>
          </Link>
          <Badge variant="teal" className="bg-teal-500/20 text-teal-300 border-teal-400/30 text-[10px]">
            TRIAL
          </Badge>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#6366F1] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-white/10 text-teal-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Upgrade Card */}
        <div className="p-4 m-3 rounded-2xl bg-gradient-to-br from-[#162044] to-[#1E1B4B] border border-indigo-500/30 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-300">
            <Clock className="h-3.5 w-3.5" /> 6 days left in trial
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Unlock full year access to all mocks, PDFs & certificates.
          </p>
          <Link href="/pricing" className="block">
            <Button variant="teal" size="sm" className="w-full">
              Upgrade ₹449/yr
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact App Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="md:hidden flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6] text-white">
                <TrainFront className="h-4 w-4" />
              </div>
            </Link>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">
                Student Cockpit
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                SSC & Railway Exam Preparation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 rounded-xl bg-orange-50 border border-orange-200 px-3 py-1.5 text-xs font-bold text-orange-700">
              <Flame className="h-4 w-4 text-orange-500" />
              <span>4 Day Streak</span>
            </div>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-teal-600" />
              {t("common.language")}
            </button>

            <Link
              href="/account"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm hover:bg-indigo-200"
              title="Account & Devices"
            >
              R
            </Link>
          </div>
        </header>

        {/* Dashboard Grid Content */}
        <div className="p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 bg-white">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Daily Streak (IST)</span>
                <Flame className="h-4 w-4 text-orange-500" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1.5">
                4 Days
              </p>
              <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                Best: 9 Days
              </p>
            </Card>

            <Card className="p-4 bg-white">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Questions Solved</span>
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1.5">
                128
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">This week: +34</p>
            </Card>

            <Card className="p-4 bg-white">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Mock Accuracy</span>
                <TrendingUp className="h-4 w-4 text-teal-600" />
              </div>
              <p className="font-display text-2xl font-extrabold text-teal-600 mt-1.5">
                74%
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Target: 85%+</p>
            </Card>

            <Card className="p-4 bg-white">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Trial Status</span>
                <Sparkles className="h-4 w-4 text-amber-500" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1.5">
                6 Days Left
              </p>
              <Link href="/pricing" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                Upgrade ₹449/yr →
              </Link>
            </Card>
          </div>

          {/* Primary Cockpit Row: Today's Action + IST Week Strip + Leitner Boxes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Daily 10 Quiz & IST Calendar */}
            <Card className="p-5 sm:p-6 lg:col-span-2 flex flex-col justify-between gap-5 bg-gradient-to-br from-[#0A1128] to-[#162044] text-white border-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <Badge variant="teal" className="bg-teal-500/20 text-teal-200 border-teal-400/30">
                    Today&apos;s Goal • 10 Questions
                  </Badge>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">
                    Daily Current Affairs Dose
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Complete today&apos;s 10 MCQs before 11:59 PM IST to keep your streak alive.
                  </p>
                </div>
                <Link href="/daily" className="shrink-0">
                  <Button variant="teal" size="md">
                    <Play className="h-4 w-4 fill-current" />
                    Start Daily Quiz
                  </Button>
                </Link>
              </div>

              {/* 7-Day IST Streak Strip */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300 font-medium">This Week (IST):</span>
                <div className="flex items-center gap-2">
                  {weekDays.map((d, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          d.done
                            ? "bg-teal-500 text-white"
                            : d.today
                            ? "border-2 border-amber-400 text-amber-300"
                            : "bg-white/10 text-slate-400"
                        }`}
                      >
                        {d.done ? "✓" : d.day}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Leitner Flashcard Box Distribution */}
            <Card className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-display font-bold text-slate-900">
                    Leitner Memory Boxes
                  </h2>
                  <Badge variant="violet">4 Due</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Cards in lower boxes repeat sooner.
                </p>
              </div>

              <div className="space-y-2">
                {leitnerCounts.map((b) => (
                  <div key={b.box} className="flex items-center gap-2 text-xs">
                    <span className="w-12 font-semibold text-slate-600">Box {b.box}</span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#14B8A6]"
                        style={{ width: `${Math.max(12, b.count * 35)}%` }}
                      />
                    </div>
                    <span className="w-4 text-right font-mono font-bold text-slate-700">
                      {b.count}
                    </span>
                  </div>
                ))}
              </div>

              <Link href="/flashcards" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  <Layers className="h-4 w-4 text-teal-600" />
                  Review Due Cards
                </Button>
              </Link>
            </Card>
          </div>

          {/* Second Row: Weak Topics + Recent Mock & Certificate */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Weak Topics */}
            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <h2 className="font-display font-bold text-slate-900">
                    Weak Topics to Fix
                  </h2>
                </div>
                <Link href="/weak-topics" className="text-xs font-semibold text-indigo-600 hover:underline">
                  Full report →
                </Link>
              </div>

              <div className="space-y-3">
                {weakTopics.map((wt) => (
                  <div key={wt.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{wt.name}</span>
                      <span className={wt.accuracy < 60 ? "text-red-600 font-bold" : "text-amber-600 font-bold"}>
                        {wt.accuracy}% ({wt.mistakes} mistakes)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${wt.accuracy < 60 ? "bg-red-500" : "bg-amber-500"}`}
                        style={{ width: `${wt.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Mock Test & Certificate */}
            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-indigo-600" />
                  <h2 className="font-display font-bold text-slate-900">
                    Recent Mock & Certificates
                  </h2>
                </div>
                <Link href="/mock-tests" className="text-xs font-semibold text-indigo-600 hover:underline">
                  All mocks →
                </Link>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                <div>
                  <Badge variant="success">Passed • 85%</Badge>
                  <p className="font-semibold text-sm text-slate-900 mt-1">
                    SSC CGL Current Affairs Mock #1
                  </p>
                  <p className="text-xs text-slate-500">Score: 42.5 / 50 • Code: IKA-2026-DEMO</p>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <a href="/api/certificate/IKA-2026-DEMO" target="_blank" rel="noopener noreferrer">
                    <Button variant="teal" size="sm">
                      <Award className="h-3.5 w-3.5" /> PDF
                    </Button>
                  </a>
                  <Link href="/results/demo-attempt-1">
                    <Button variant="ghost" size="sm" className="w-full text-xs">
                      Review
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          {/* Continue Learning Classes */}
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-slate-900">
                Continue Classes & Notes
              </h2>
              <Link href="/practice" className="text-xs font-semibold text-indigo-600 hover:underline">
                Browse all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DEMO_CLASSES.map((item) => (
                <Link key={item.id} href={`/c/${item.slug}`}>
                  <div className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-indigo-600">{item.month}</span>
                      <h3 className="font-semibold text-sm text-slate-900">
                        {locale === "hi" ? item.title_hi : item.title_en}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5" /> Video + Quiz + PDF
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
