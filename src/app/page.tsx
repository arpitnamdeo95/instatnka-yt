"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Clock,
  ShieldCheck,
  ChevronDown,
  MessageCircle,
  Sparkles,
  Lock,
  ArrowRight,
  Zap,
  Check,
  BookOpen,
  Gamepad2,
  PlayCircle,
  CheckCircle2,
  Award,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { DEMO_SINGLE_COURSE, type SingleCourseData } from "@/lib/course-data";
import { trackMetaEvent } from "@/lib/meta";
import { HomeSlidePreview } from "@/components/sales/HomeSlidePreview";
import { InteractiveFlashcardShowcase } from "@/components/sales/InteractiveFlashcardShowcase";
import { CheckoutModal } from "@/components/sales/CheckoutModal";
import { ConsentBanner } from "@/components/sales/ConsentBanner";
import { StarLadder } from "@/components/ui/StarLadder";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { RadarMastery3D } from "@/components/dashboard/RadarMastery3D";

const EXAM_TAGS = [
  "UPSC Prelims & Mains",
  "SSC CGL & CHSL",
  "State PSC",
  "Banking & RBI",
  "Railways NTPC",
  "Defence CDS & NDA",
  "National Appointments",
  "Union Budget & Economy",
  "ISRO & Science Tech",
  "Global Summits 2026",
  "Padma & National Awards",
];

const HERO_RADAR_AXES = [
  { label: "Polity", value: 92, detail: "Key Bills & Acts" },
  { label: "Economy", value: 86, detail: "Budget & RBI" },
  { label: "Sci-Tech", value: 88, detail: "ISRO & AI" },
  { label: "Awards", value: 94, detail: "Padma & Sports" },
  { label: "Summits", value: 84, detail: "G20 & Global" },
  { label: "Revision", value: 96, detail: "Slide E-Book" },
];

const FAQS = [
  {
    q: "How do I get access after paying?",
    a: "Immediately after Razorpay payment, your account is unlocked automatically using the email you enter at checkout. You also receive a confirmation email + downloadable GST invoice.",
  },
  {
    q: "Can I watch on both my phone and laptop?",
    a: "Yes! Every enrollment includes 2-device protected access so you can revise on mobile while commuting and on laptop at your desk.",
  },
  {
    q: "Are the Slide E-Books included inside the price?",
    a: "Yes. Every 15–20 minute video part is paired with a mobile-first Slide E-Book right inside the lesson player at zero extra cost.",
  },
  {
    q: "How long will my course access remain valid?",
    a: "You get 1 full year (12 months) of unlimited replays, slide revisions, and private synced notes.",
  },
];

export default function SalesLandingPage() {
  const [course, setCourse] = useState<SingleCourseData>(DEMO_SINGLE_COURSE);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [openChapterId, setOpenChapterId] = useState<string>(
    DEMO_SINGLE_COURSE.chapters[0]?.id || ""
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    mins: 0,
    secs: 0,
    expired: false,
  });

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        if (d.course) {
          setCourse(d.course);
          if (d.course.chapters?.[0]?.id) {
            setOpenChapterId(d.course.chapters[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!course.countdownEndAt) return;
    const target = new Date(course.countdownEndAt).getTime();

    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0, expired: true });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
        expired: false,
      });
    };

    const raf = requestAnimationFrame(update);
    const id = setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, [course.countdownEndAt]);

  const activePriceInr = timeLeft.expired ? course.originalPriceInr : course.priceInr;
  const savingsPct = Math.max(
    0,
    Math.round(((course.originalPriceInr - activePriceInr) / course.originalPriceInr) * 100)
  );
  const totalParts = course.chapters.reduce((acc, ch) => acc + ch.parts.length, 0);
  const totalMinutes = Math.round(
    course.chapters.reduce(
      (sum, ch) => sum + ch.parts.reduce((ps, p) => ps + (p.durationSeconds || 0), 0),
      0
    ) / 60
  );

  const openCheckout = () => {
    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 pb-24 md:pb-12 transition-colors">
      {/* SECTION 1: LIGHT-MODE 3D ARCHITECTURAL BENTO HERO */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-blue-500/12 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 right-1/5 h-72 w-72 rounded-full bg-[#C9F269]/25 blur-[100px]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT HERO BENTO CARD (7 COLS) */}
            <div className="lg:col-span-7 rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_14px_44px_-16px_rgba(15,23,42,0.1)] p-7 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#181A1F] px-3.5 py-1 text-xs font-bold">
                    <Sparkles className="h-3.5 w-3.5" /> 2026 Year-End Edition
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F3F7] dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {totalParts} Crisp Video Parts • {totalMinutes} Mins Total
                  </span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[#181A1F] dark:text-white">
                  Master All of <span className="text-[#2563EB]">2026 Current Affairs</span> in Crisp 15–20 Min Lessons
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Zero 3-hour boring marathons. Zero scattered Telegram PDFs. Every focused video lesson is paired with a visual, swipe-friendly Slide E-Book for instant exam recall.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button variant="primary" size="lg" onClick={openCheckout}>
                    Enroll Now — ₹{activePriceInr}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setPreviewPlaying(true)}
                  >
                    <Play className="h-4 w-4 fill-current text-[#2563EB]" />
                    Watch Free Preview
                  </Button>
                </div>
              </div>

              {/* Bottom 3 Crisp Bento Stat Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-black/[0.05] dark:border-white/[0.08]">
                <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3">
                  <span className="h-9 w-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#181A1F] dark:text-white">15–20 Min Parts</p>
                    <p className="text-[11px] text-slate-500">Zero fluff, high yield</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3">
                  <span className="h-9 w-9 rounded-xl bg-emerald-500/12 text-emerald-600 flex items-center justify-center shrink-0">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#181A1F] dark:text-white">Slide E-Book</p>
                    <p className="text-[11px] text-slate-500">Paired with every part</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3">
                  <span className="h-9 w-9 rounded-xl bg-violet-500/12 text-violet-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#181A1F] dark:text-white">1-Year Access</p>
                    <p className="text-[11px] text-slate-500">2 devices + GST invoice</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 3D INTERACTIVE BENTO STACK (5 COLS) */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* 3D Interactive Preview Player Card */}
              <Tilt3DCard
                maxTilt={9}
                className="rounded-[28px] bg-gradient-to-br from-[#181A1F] via-[#1D2944] to-[#1D4ED8] p-6 text-white shadow-xl border border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-0.5 text-[11px] font-bold">
                    FREE SAMPLE LESSON
                  </span>
                  <span className="text-xs font-mono text-white/75">HD • 16 mins</span>
                </div>

                {previewPlaying ? (
                  <div className="rounded-2xl bg-black/50 border border-white/15 p-5 text-center space-y-3">
                    <PlayCircle className="h-10 w-10 text-[#C9F269] mx-auto" />
                    <p className="text-sm font-semibold">Part 1 Free Preview Ready</p>
                    <p className="text-xs text-white/75">
                      Open the interactive lesson player to watch Part 1 and swipe its Slide E-Book free.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <Link href={`/course/${course.chapters[0]?.parts[0]?.id || ""}`}>
                        <Button variant="primary" size="sm">
                          Open Lesson Player <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPreviewPlaying(false)}
                        className="text-xs text-white/70 hover:text-white px-2 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPreviewPlaying(true)}
                    className="w-full text-left group cursor-pointer space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="h-14 w-14 rounded-2xl bg-white text-[#181A1F] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
                        <Play className="h-6 w-6 fill-current text-[#2563EB] ml-0.5" />
                      </span>
                      <div>
                        <p className="font-bold text-base leading-snug">
                          {course.chapters[0]?.parts[0]?.title || "Part 1: National & Polity Highlights"}
                        </p>
                        <p className="text-xs text-white/75 mt-0.5">
                          Tap to preview video + mobile slide deck
                        </p>
                      </div>
                    </div>
                  </button>
                )}
              </Tilt3DCard>

              {/* 3D Radar + Word Rain Mini Bento Row */}
              <div className="rounded-[28px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <p className="text-sm font-bold text-[#181A1F] dark:text-white">
                      3D Mastery Coverage
                    </p>
                    <p className="text-[11px] text-slate-400">Move cursor over chart to explore</p>
                  </div>
                  <span className="rounded-full bg-blue-600/10 text-blue-600 px-2.5 py-0.5 text-[11px] font-bold">
                    Live Radar
                  </span>
                </div>
                <RadarMastery3D axes={HERO_RADAR_AXES} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CLEAN EXAM MARQUEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-2xl bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] py-3.5 overflow-hidden shadow-xs">
          <div className="flex w-max animate-marquee gap-3">
            {[...EXAM_TAGS, ...EXAM_TAGS].map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#F2F3F7] dark:bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#181A1F] dark:text-slate-200 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: 4-STEP 3D BENTO METHOD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <Badge variant="violet">How InstantKA Works</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#181A1F] dark:text-white mt-2">
              4 Simple Steps to Lock In 2026 Current Affairs
            </h2>
          </div>
          <Link href="/dashboard" className="text-sm font-semibold text-[#2563EB] hover:underline">
            Preview Student Dashboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Watch 15–20 Min Video",
              desc: "High-density visual explanations covering only exam-relevant events.",
              grad: "from-blue-600 to-indigo-600",
            },
            {
              step: "02",
              title: "Swipe the Slide E-Book",
              desc: "Reinforce every fact immediately with crisp mobile revision slides.",
              grad: "from-emerald-600 to-teal-500",
            },
            {
              step: "03",
              title: "Save Private Notes",
              desc: "Jot memory hooks right beneath each lesson — synced to your account.",
              grad: "from-violet-600 to-purple-500",
            },
            {
              step: "04",
              title: "Track 3D Radar & Stars",
              desc: "Watch your mastery radar and Star Ladder fill up as exam day nears.",
              grad: "from-[#181A1F] to-blue-700",
            },
          ].map((item) => (
            <Tilt3DCard
              key={item.step}
              maxTilt={8}
              className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 shadow-sm space-y-4"
            >
              <span
                className={`inline-flex h-10 w-10 rounded-2xl bg-gradient-to-br ${item.grad} text-white font-mono text-sm font-bold items-center justify-center shadow-sm`}
              >
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-[#181A1F] dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* SECTION 4: INTERACTIVE 3D FLASHCARDS & SLIDE E-BOOK SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-10 shadow-sm">
          <InteractiveFlashcardShowcase />
        </div>

        <div className="rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 sm:p-10 shadow-sm">
          <HomeSlidePreview />
        </div>
      </section>

      {/* SECTION 5: LIVE COURSE CURRICULUM BENTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="amber">Full Syllabus Included</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#181A1F] dark:text-white mt-2">
              Inside the 2026 Year-End Course
            </h2>
          </div>
          <p className="text-sm text-slate-500">
            {totalParts} focused video lessons • {totalMinutes} minutes total
          </p>
        </div>

        <div className="space-y-4">
          {course.chapters.map((ch) => {
            const isOpen = openChapterId === ch.id;
            return (
              <div
                key={ch.id}
                className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenChapterId(isOpen ? "" : ch.id)}
                  className="w-full p-5 sm:px-7 flex items-center justify-between text-left hover:bg-[#F8F9FB] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#181A1F] dark:text-white">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ch.parts.length} Video Lessons + Slide-Style E-Book
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] border-t border-black/[0.05] dark:border-white/[0.06]">
                    {ch.parts.map((pt) => (
                      <div
                        key={pt.id}
                        className="p-4 sm:px-7 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {pt.isFreePreview ? (
                            <PlayCircle className="h-5 w-5 text-[#2563EB] shrink-0" />
                          ) : (
                            <Lock className="h-5 w-5 text-slate-400 shrink-0" />
                          )}
                          <div>
                            <p className="font-semibold text-sm text-[#181A1F] dark:text-white">
                              {pt.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {Math.round(pt.durationSeconds / 60)} mins • {pt.ebookPagesCount} E-Book Slides
                            </p>
                          </div>
                        </div>
                        {pt.isFreePreview ? (
                          <Link href={`/course/${pt.id}`}>
                            <Badge variant="amber">Watch Free →</Badge>
                          </Link>
                        ) : (
                          <Badge variant="default">Included in Course</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: WORD RAIN FREE GAME + STAR LADDER BENTO ROW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Tilt3DCard
            maxTilt={7}
            className="lg:col-span-6 rounded-[28px] bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0F172A] p-7 sm:p-8 text-white shadow-xl flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-1 text-xs font-bold">
                <Gamepad2 className="h-3.5 w-3.5" /> Free Revision Arcade
              </span>
              <h2 className="font-serif text-3xl font-bold leading-tight">
                Play Word Rain — 60-Second GK &amp; Vocab Sprint
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Test your exam reflexes for free before enrolling. Catch the right answers before they hit the ground.
              </p>
            </div>
            <div>
              <Link href="/word-rain">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white text-[#181A1F] hover:bg-[#C9F269]"
                >
                  Play Word Rain Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Tilt3DCard>

          <div className="lg:col-span-6">
            <StarLadder completedCount={2} totalCount={totalParts || 6} />
          </div>
        </div>
      </section>

      {/* SECTION 7: FLAGSHIP PRICING BENTO CARD */}
      <section id="buy" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-[32px] bg-white dark:bg-[#121A2B] border-2 border-[#2563EB]/25 shadow-[0_24px_64px_-20px_rgba(37,99,235,0.22)] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-1 text-xs font-bold">
                <Zap className="h-3.5 w-3.5 inline mr-1" />
                Save {savingsPct}% Launch Offer
              </span>
              <span className="text-xs font-semibold text-slate-500">One-time payment • No auto-renewal</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#181A1F] dark:text-white">
              {course.title}
            </h2>

            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {[
                `All ${totalParts} crisp 15–20 min HD video lessons`,
                "Mobile-first Slide E-Book paired with every lesson",
                "Private synced revision notes & 3D Mastery Dashboard",
                "1 full year access on up to 2 devices + GST Invoice",
              ].map((perk) => (
                <li key={perk} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-[24px] bg-[#F6F7FA] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] p-6 space-y-5 text-center">
            {!timeLeft.expired && course.countdownEndAt && (
              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: timeLeft.days, l: "Days" },
                  { v: timeLeft.hours, l: "Hrs" },
                  { v: timeLeft.mins, l: "Min" },
                  { v: timeLeft.secs, l: "Sec" },
                ].map((t) => (
                  <div key={t.l} className="rounded-xl bg-white dark:bg-[#121A2B] py-2 shadow-xs">
                    <p className="font-mono text-lg font-bold text-[#181A1F] dark:text-white">
                      {String(t.v).padStart(2, "0")}
                    </p>
                    <p className="text-[10px] text-slate-400 uppercase">{t.l}</p>
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="flex items-baseline justify-center gap-2.5">
                <span className="text-4xl sm:text-5xl font-bold text-[#181A1F] dark:text-white">
                  ₹{activePriceInr}
                </span>
                {course.originalPriceInr > activePriceInr && (
                  <span className="text-lg text-slate-400 line-through">
                    ₹{course.originalPriceInr}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">Inclusive of GST • Instant activation</p>
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={openCheckout}>
              Enroll Now — ₹{activePriceInr} <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <Award className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>UPI, Cards, NetBanking via Razorpay</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ BENTO */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        <h2 className="font-serif text-3xl font-bold text-center text-[#181A1F] dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-left font-semibold text-sm text-[#181A1F] dark:text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform shrink-0 ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <a
            href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
              "Hi, I have a question about the 2026 Current Affairs course."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#121A2B] border border-black/[0.08] px-5 py-2.5 text-xs font-semibold text-[#181A1F] dark:text-white hover:border-emerald-500 transition-colors shadow-xs"
          >
            <MessageCircle className="h-4 w-4 text-emerald-500" />
            Still have questions? Chat on WhatsApp
          </a>
        </div>
      </section>

      {/* Sticky Mobile Buy Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-3 z-40 rounded-2xl bg-[#181A1F] text-white p-3 shadow-2xl flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-white/70">2026 Course</p>
          <p className="font-bold text-base">
            ₹{activePriceInr}{" "}
            <span className="text-xs line-through text-white/50">₹{course.originalPriceInr}</span>
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCheckout}>
          <Check className="h-3.5 w-3.5" /> Enroll Now
        </Button>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        priceInr={activePriceInr}
        originalPriceInr={course.originalPriceInr}
      />
      <ConsentBanner />
    </div>
  );
}
