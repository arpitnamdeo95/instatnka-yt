"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Flame,
  BookOpen,
  Layers,
  Trophy,
  AlertTriangle,
  Bookmark,
  User,
  Languages,
  Sparkles,
  Play,
  ArrowRight,
  CheckCircle2,
  Clock,
  Award,
  FileText,
  TrendingUp,
  Shield,
  LogOut,
  Zap,
  MapPin,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { useAuth } from "@/lib/auth-context";
import {
  DEMO_CLASSES,
  DEMO_FLASHCARDS,
  DEMO_QUESTIONS,
  DEMO_TOPICS,
} from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ExamCountdown } from "@/components/dashboard/ExamCountdown";
import DailyQuizPage from "@/app/daily/page";
import { PracticeClient } from "@/components/content/PracticeClient";
import FlashcardsPage from "@/app/flashcards/page";
import MockTestsPage from "@/app/mock-tests/page";
import IndiaGKMapPage from "@/app/maps/page";
import RapidFirePage from "@/app/rapid-fire/page";
import LeaderboardPage from "@/app/leaderboard/page";
import WeakTopicsPage from "@/app/weak-topics/page";
import SavedPage from "@/app/saved/page";
import AccountPage from "@/app/account/page";

type DashboardTab =
  | "overview"
  | "daily"
  | "practice"
  | "flashcards"
  | "mock-tests"
  | "maps"
  | "rapid-fire"
  | "leaderboard"
  | "weak-topics"
  | "saved"
  | "account";

export default function DashboardPage() {
  const router = useRouter();
  const { locale, t, toggleLocale } = useLocale();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [quickAnswer, setQuickAnswer] = useState<number | null>(null);

  const quickQ = DEMO_QUESTIONS[1];

  const sidebarItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: "overview", label: t("common.dashboard"), icon: LayoutDashboard },
    { id: "daily", label: t("common.dailyQuiz"), icon: Flame, badge: "10 Qs" },
    { id: "practice", label: t("common.practice"), icon: BookOpen },
    { id: "flashcards", label: t("common.flashcards"), icon: Layers, badge: "4 Due" },
    { id: "mock-tests", label: t("common.mockTests"), icon: Trophy },
    { id: "maps", label: "India GK Atlas", icon: MapPin, badge: "New" },
    { id: "rapid-fire", label: "Rapid Fire 60", icon: Zap, badge: "60s" },
    { id: "leaderboard", label: "Leaderboard", icon: Award, badge: "#4" },
    { id: "weak-topics", label: t("common.weakTopics"), icon: AlertTriangle },
    { id: "saved", label: t("common.saved"), icon: Bookmark },
    { id: "account", label: t("common.account"), icon: User },
  ];

  const weekDays = [
    { day: "M", done: true },
    { day: "T", done: true },
    { day: "W", done: true },
    { day: "T", done: true },
    { day: "F", done: false, today: true },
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

  const activeLabel =
    sidebarItems.find((item) => item.id === activeTab)?.label ?? t("common.dashboard");

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Persistent Forest Green Sidebar */}
      <aside className="hidden md:flex md:w-64 flex-col bg-forest text-cream/85 shrink-0 border-r border-forest/20 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center justify-between border-b border-cream/10 shrink-0">
          <Link href="/" className="inline-flex items-baseline gap-0.5">
            <span className="font-serif text-xl text-cream">instant</span>
            <span className="font-devanagari font-bold text-xl text-terracotta">कअ</span>
          </Link>
          <Badge className="bg-gold/25 text-gold border border-gold/40 text-[10px]">
            {user?.role === "admin" ? "ADMIN" : "TRIAL"}
          </Badge>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-cream-2 text-forest font-bold shadow-sm"
                    : "text-cream/80 hover:bg-white/10 hover:text-cream"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? "bg-terracotta text-cream-2" : "bg-white/10 text-gold"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="mt-3 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold bg-terracotta text-cream-2 hover:bg-terracotta/90"
            >
              <Shield className="h-4 w-4" />
              Open Admin Console
            </Link>
          )}
        </nav>

        <div className="p-4 m-3 rounded-2xl bg-white/10 border border-cream/15 space-y-2.5 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gold">
            <Clock className="h-3.5 w-3.5" /> {user?.trialDaysLeft ?? 6} days left in trial
          </div>
          <p className="text-xs text-cream/75 leading-relaxed">
            Unlock full year access to all mocks, PDFs &amp; certificates.
          </p>
          <Link href="/pricing" className="block">
            <Button variant="primary" size="sm" className="w-full">
              Upgrade ₹449/yr
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-cream-2/95 backdrop-blur-md border-b border-forest/10">
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href="/" className="md:hidden inline-flex items-baseline gap-0.5">
                <span className="font-serif text-xl text-forest">instant</span>
                <span className="font-devanagari font-bold text-xl text-terracotta">कअ</span>
              </Link>
              <div>
                <h1 className="font-serif text-lg sm:text-xl text-forest leading-tight">
                  {activeTab === "overview"
                    ? user
                      ? `Welcome, ${user.name}`
                      : "Student Cockpit"
                    : activeLabel}
                </h1>
                <p className="text-[11px] text-muted hidden sm:block">
                  {user
                    ? `${user.email} • ${user.role.toUpperCase()}`
                    : "Unified Learning Workspace • Everything in one place"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeTab !== "overview" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab("overview")}
                  className="hidden sm:inline-flex"
                >
                  Overview
                </Button>
              )}

              {!user && (
                <Link href="/login">
                  <Button variant="primary" size="sm">
                    Sign In
                  </Button>
                </Link>
              )}

              <button
                type="button"
                onClick={toggleLocale}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-cream px-3 py-1.5 text-xs font-mono uppercase text-forest hover:border-terracotta cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5 text-terracotta" />
                {t("common.language")}
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push("/login");
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-semibold text-forest hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Horizontal Tab Switcher */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-2.5">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-forest text-cream-2"
                      : "bg-cream text-forest/80 border border-forest/15"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Active Workspace Pane */}
        <div className="flex-1 min-w-0">
          {activeTab === "overview" && (
            <div className="p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
              <ExamCountdown />

              {/* Top KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-muted">
                    <span>Daily Streak (IST)</span>
                    <Flame className="h-4 w-4 text-terracotta" />
                  </div>
                  <p className="font-serif text-2xl text-forest mt-1.5">4 Days</p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">Best: 9 Days</p>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-muted">
                    <span>Questions Solved</span>
                    <CheckCircle2 className="h-4 w-4 text-forest" />
                  </div>
                  <p className="font-serif text-2xl text-forest mt-1.5">128</p>
                  <p className="text-[11px] text-muted mt-0.5">This week: +34</p>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-muted">
                    <span>Mock Accuracy</span>
                    <TrendingUp className="h-4 w-4 text-emerald-700" />
                  </div>
                  <p className="font-serif text-2xl text-emerald-700 mt-1.5">74%</p>
                  <p className="text-[11px] text-muted mt-0.5">Target: 85%+</p>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-muted">
                    <span>Plan Status</span>
                    <Sparkles className="h-4 w-4 text-gold" />
                  </div>
                  <p className="font-serif text-2xl text-forest mt-1.5">
                    {user?.trialDaysLeft ?? 6} Days Left
                  </p>
                  <Link href="/pricing" className="text-[11px] text-terracotta font-semibold hover:underline">
                    Upgrade ₹449/yr →
                  </Link>
                </Card>
              </div>

              {/* Primary Cockpit Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <Card className="p-5 sm:p-6 flex flex-col justify-between gap-5 bg-forest text-cream-2 border-none">
                  <div className="space-y-2">
                    <Badge className="bg-gold/25 text-gold border border-gold/40">
                      Today&apos;s Goal • 10 Questions
                    </Badge>
                    <h2 className="font-serif text-2xl text-cream">
                      Daily Current Affairs Dose
                    </h2>
                    <p className="text-xs text-cream/80 leading-relaxed">
                      Complete today&apos;s 10 MCQs before 11:59 PM IST to keep your streak alive.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-cream/15 space-y-3">
                    <div className="flex items-center justify-between gap-1.5">
                      {weekDays.map((d, i) => (
                        <div
                          key={i}
                          className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            d.done
                              ? "bg-terracotta text-cream-2"
                              : d.today
                              ? "border-2 border-gold text-gold"
                              : "bg-white/10 text-cream/60"
                          }`}
                        >
                          {d.done ? "✓" : d.day}
                        </div>
                      ))}
                    </div>

                    <Button
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={() => setActiveTab("daily")}
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Start Daily Quiz
                    </Button>
                  </div>
                </Card>

                <Card className="p-5 sm:p-6 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="violet">Quick Practice</Badge>
                      <span className="text-[11px] font-mono uppercase text-terracotta">Polity &amp; GK</span>
                    </div>
                    <p className="font-semibold text-sm text-forest leading-snug">
                      {locale === "hi" ? quickQ.text_hi : quickQ.text_en}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    {quickQ.options.map((opt, idx) => {
                      const answered = quickAnswer !== null;
                      const correct = idx === quickQ.correct_index;
                      const chosen = quickAnswer === idx;
                      let cls = "border-forest/15 bg-cream hover:border-forest";
                      if (answered) {
                        if (correct) cls = "border-emerald-600 bg-emerald-50 text-emerald-900";
                        else if (chosen) cls = "border-red-400 bg-red-50 text-red-900";
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuickAnswer(idx)}
                          className={`w-full rounded-xl border px-3 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${cls}`}
                        >
                          {locale === "hi" ? opt.hi : opt.en}
                        </button>
                      );
                    })}
                  </div>
                </Card>

                <Card className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h2 className="font-serif text-lg text-forest">
                        Leitner Memory Boxes
                      </h2>
                      <Badge variant="amber">4 Due</Badge>
                    </div>
                    <p className="text-xs text-muted">
                      Cards in lower boxes repeat sooner.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {leitnerCounts.map((b) => (
                      <div key={b.box} className="flex items-center gap-2 text-xs">
                        <span className="w-12 font-semibold text-forest">Box {b.box}</span>
                        <div className="flex-1 h-2.5 rounded-full bg-cream overflow-hidden border border-forest/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-forest to-terracotta"
                            style={{ width: `${Math.max(12, b.count * 35)}%` }}
                          />
                        </div>
                        <span className="w-4 text-right font-mono font-bold text-forest">
                          {b.count}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setActiveTab("flashcards")}
                  >
                    <Layers className="h-4 w-4 text-terracotta" />
                    Review Due Cards
                  </Button>
                </Card>
              </div>

              {/* Weak Topics + Recent Mock & Certificate */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Card className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-terracotta" />
                      <h2 className="font-serif text-lg text-forest">Weak Topics to Fix</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("weak-topics")}
                      className="text-xs font-semibold text-terracotta hover:underline cursor-pointer"
                    >
                      Full report →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {weakTopics.map((wt) => (
                      <div key={wt.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-forest">{wt.name}</span>
                          <span className={wt.accuracy < 60 ? "text-red-600 font-bold" : "text-terracotta font-bold"}>
                            {wt.accuracy}% ({wt.mistakes} mistakes)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-cream overflow-hidden border border-forest/10">
                          <div
                            className={`h-full rounded-full ${wt.accuracy < 60 ? "bg-red-500" : "bg-gold"}`}
                            style={{ width: `${wt.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-forest" />
                      <h2 className="font-serif text-lg text-forest">Recent Mock &amp; Certificates</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("mock-tests")}
                      className="text-xs font-semibold text-terracotta hover:underline cursor-pointer"
                    >
                      All mocks →
                    </button>
                  </div>

                  <div className="rounded-xl border border-forest/15 bg-cream p-4 flex items-center justify-between gap-3">
                    <div>
                      <Badge variant="success">Passed • 85%</Badge>
                      <p className="font-semibold text-sm text-forest mt-1">
                        SSC CGL Current Affairs Mock #1
                      </p>
                      <p className="text-xs text-muted">Score: 42.5 / 50 • Rank #142 (94.8%ile)</p>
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

                  <div className="rounded-xl border border-peacock/25 bg-peacock/5 p-4 flex items-center justify-between gap-3">
                    <div>
                      <Badge variant="violet">Monthly Capsule PDF</Badge>
                      <p className="font-semibold text-sm text-forest mt-1">
                        November 2026 One-Liner Revision Capsule
                      </p>
                      <p className="text-xs text-muted">Watermarked • 180+ Exam-Ready Facts (EN/HI)</p>
                    </div>
                    <a href="/api/pdf/demo-pdf-1" target="_blank" rel="noopener noreferrer" className="shrink-0">
                      <Button variant="outline" size="sm">
                        <FileText className="h-3.5 w-3.5" /> Download
                      </Button>
                    </a>
                  </div>
                </Card>
              </div>

              {/* Milestone Badges */}
              <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg text-forest">Milestone Badges</h2>
                  <p className="text-xs text-muted">Earned through daily consistency and mock accuracy.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="amber">🔥 4-Day IST Streak</Badge>
                  <Badge variant="teal">✅ 100+ Qs Solved</Badge>
                  <Badge variant="violet">🏆 85% Mock Club</Badge>
                </div>
              </Card>

              {/* Continue Learning Classes */}
              <Card className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg text-forest">Continue Classes &amp; Notes</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("practice")}
                    className="text-xs font-semibold text-terracotta hover:underline cursor-pointer"
                  >
                    Browse all →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DEMO_CLASSES.map((item) => (
                    <Link key={item.id} href={`/c/${item.slug}`}>
                      <div className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-forest transition-all flex items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-mono font-bold text-terracotta">{item.month}</span>
                          <h3 className="font-semibold text-sm text-forest">
                            {locale === "hi" ? item.title_hi : item.title_en}
                          </h3>
                          <p className="text-xs text-muted flex items-center gap-2">
                            <FileText className="h-3.5 w-3.5" /> Video + Quiz + PDF
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-forest/50 shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {activeTab === "daily" && <DailyQuizPage />}
          {activeTab === "practice" && (
            <PracticeClient classes={DEMO_CLASSES} topics={DEMO_TOPICS} />
          )}
          {activeTab === "flashcards" && <FlashcardsPage />}
          {activeTab === "mock-tests" && <MockTestsPage />}
          {activeTab === "maps" && <IndiaGKMapPage />}
          {activeTab === "rapid-fire" && <RapidFirePage />}
          {activeTab === "leaderboard" && <LeaderboardPage />}
          {activeTab === "weak-topics" && <WeakTopicsPage />}
          {activeTab === "saved" && <SavedPage />}
          {activeTab === "account" && <AccountPage />}
        </div>
      </div>
    </div>
  );
}
