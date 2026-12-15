"use client";

import React, { useEffect, useRef, useState } from "react";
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
  FileText,
  Layers,
  Smartphone,
  Flame,
  Star,
  Calendar,
  TrendingUp,
  Newspaper,
  Compass,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import { DEMO_SINGLE_COURSE, type SingleCourseData } from "@/lib/course-data";
import { BLOG_POSTS } from "@/lib/blog-data";
import { trackMetaEvent } from "@/lib/meta";
import { HeroOrbitalStage } from "@/components/sales/HeroOrbitalStage";
import { TimelineScrubber2026 } from "@/components/sales/TimelineScrubber2026";
import { StudyPlanSimulator } from "@/components/sales/StudyPlanSimulator";
import { HomeSlidePreview } from "@/components/sales/HomeSlidePreview";
import { InteractiveFlashcardShowcase } from "@/components/sales/InteractiveFlashcardShowcase";
import { ComparisonShowcase } from "@/components/sales/ComparisonShowcase";
import { StudioPreviewShowcase } from "@/components/sales/StudioPreviewShowcase";
import { HomeMiniQuiz } from "@/components/sales/HomeMiniQuiz";
import { CheckoutModal } from "@/components/sales/CheckoutModal";
import { ConsentBanner } from "@/components/sales/ConsentBanner";
import { StarLadder } from "@/components/ui/StarLadder";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { MagneticWrap } from "@/components/ui/MagneticWrap";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { MicroPackPlayer } from "@/components/packs/MicroPackPlayer";
import { DEFAULT_MICRO_PACKS, type MicroTopicPack } from "@/lib/micro-packs";

const RIBBON_EXAMS = [
  "UPSC Prelims & Mains",
  "SSC CGL & CHSL",
  "State PSC",
  "Banking & RBI Grade B",
  "Railways NTPC",
  "Defence CDS & NDA",
  "IBPS PO & Clerk",
];

const RIBBON_THEMES = [
  "Union Budget 2026–27",
  "Constitutional Appointments",
  "ISRO & Space Missions",
  "Padma & Bharat Ratna",
  "Global Summits & G20",
  "Joint Military Exercises",
  "Nobel & Grand Slams",
  "GI Tags & Ramsar Sites",
];

const KINETIC_FLIP_WORDS = [
  "Polity & Bills",
  "Budget & RBI",
  "ISRO & Space",
  "Global Summits",
  "Awards & Sports",
];

const ASPIRANT_VOICES = [
  {
    name: "Ananya Verma",
    exam: "UPSC & State PCS Aspirant",
    quote:
      "I used to hoard 10 Telegram PDFs and never finish one. Finishing one 16-min InstantKA lesson + swiping its Slide E-Book on the metro completely fixed my revision consistency.",
    highlight: "Finished Jan–Dec revision in 6 days",
    initials: "AV",
    accent: "from-blue-600 to-indigo-600",
  },
  {
    name: "Rohan Kulkarni",
    exam: "SSC CGL & Banking Aspirant",
    quote:
      "The Memory Hooks and Exam-Eve Cram Sheet are a game changer. Instead of scrolling 300 pages before my mock test, I just revise my starred facts in 12 minutes.",
    highlight: "Daily 5-MCQ streak: 14 days",
    initials: "RK",
    accent: "from-emerald-600 to-teal-500",
  },
  {
    name: "Meera Nair",
    exam: "Defence CDS & Railways Aspirant",
    quote:
      "Cleanest study platform I have used. Zero distractions, crystal clear audio, works smoothly on both my phone and laptop, and instant GST invoice right in settings.",
    highlight: "2-device mobile + laptop sync",
    initials: "MN",
    accent: "from-violet-600 to-purple-600",
  },
];

const FAQS = [
  {
    q: "How do I get access after paying?",
    a: "Sign in with Google or Email first, then complete Razorpay checkout. Your course unlocks immediately on your dashboard with an automated confirmation email and downloadable GST invoice.",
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
    a: "You get 1 full year (12 months) of unlimited replays, slide revisions, daily 5-MCQ check-ins, Exam-Eve Cram Sheet, and private synced notes.",
  },
];

export default function SalesLandingPage() {
  const { user } = useAuth();
  const heroRef = useRef<HTMLElement>(null);
  const [heroSpot, setHeroSpot] = useState({ x: 500, y: 260, active: false });
  const [course, setCourse] = useState<SingleCourseData>(DEMO_SINGLE_COURSE);
  const [microPacks, setMicroPacks] = useState<MicroTopicPack[]>(DEFAULT_MICRO_PACKS);
  const [activePackIdx, setActivePackIdx] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);
  const [showFloatingDock, setShowFloatingDock] = useState(false);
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
      .catch(() => { });
    fetch("/api/micro-packs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.packs && Array.isArray(d.packs) && d.packs.length > 0) {
          setMicroPacks(d.packs);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((i) => (i + 1) % KINETIC_FLIP_WORDS.length);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingDock(window.scrollY > 520);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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

  // Always use Admin's configured selling price (never jump to crossed-out originalPriceInr)
  const activePriceInr = course.priceInr;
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
  const totalSlides = course.chapters.reduce(
    (sum, ch) => sum + ch.parts.reduce((ps, p) => ps + (p.ebookPagesCount || 0), 0),
    0
  );
  const firstPartId = course.chapters[0]?.parts[0]?.id || "";
  const firstPartTitle =
    course.chapters[0]?.parts[0]?.title || "Part 1: 2026 Key Appointments & Awards";
  const previewHref = user
    ? `/course/${firstPartId}`
    : `/login?next=${encodeURIComponent(`/course/${firstPartId}`)}`;
  const featuredBlogs = BLOG_POSTS.slice(0, 3);

  const openCheckout = () => {
    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
    setCheckoutOpen(true);
  };

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setHeroSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 pb-24 md:pb-16 transition-colors overflow-x-clip">
      <ScrollProgressBar />

      {/* FLOATING QUICK-JUMP GLASS PILL DOCK (DESKTOP) */}
      <div
        className={`hidden xl:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-40 items-center gap-1 rounded-full bg-[#141B5E]/90 dark:bg-[#121A2B]/95 backdrop-blur-xl border border-white/15 px-3 py-1.5 shadow-[0_18px_45px_rgba(20,27,94,0.45)] text-white transition-all duration-500 ${showFloatingDock
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-8 pointer-events-none"
          }`}
      >
        <span className="inline-flex items-center gap-1 px-2.5 text-[11px] font-mono text-[#C9F269] font-bold">
          <Compass className="h-3.5 w-3.5" /> Explore
        </span>
        {[
          { href: "#reel", label: "2026 Time-Reel" },
          { href: "#planner", label: "Study Planner" },
          { href: "#studio", label: "3D Studio" },
          { href: "#mobile-slides", label: "3D Phone" },
          { href: "#quiz", label: "Live Quiz" },
          { href: "#curriculum", label: "Syllabus" },
        ].map((nav) => (
          <a
            key={nav.href}
            href={nav.href}
            className="rounded-full px-3 py-1 text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            {nav.label}
          </a>
        ))}
        <button
          type="button"
          onClick={openCheckout}
          className="ml-1 rounded-full bg-[#C9F269] text-[#141B5E] px-3.5 py-1 text-xs font-bold hover:bg-white transition-colors cursor-pointer"
        >
          Enroll ₹{activePriceInr}
        </button>
      </div>

      {/* SECTION 0: LIVE INTERACTIVE MICRO-TOPIC PACK (EXACT PROTOTYPE FORMAT) */}
      <section className="w-full bg-[#140D15] pt-4 pb-8 sm:pt-6 sm:pb-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3">
          {microPacks.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-2">
                {microPacks.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePackIdx(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      activePackIdx === idx
                        ? "bg-[#FFBF1F] text-[#140D15]"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
              <Link
                href="/packs"
                className="text-xs font-bold text-[#FFBF1F] hover:underline inline-flex items-center gap-1"
              >
                All Micro-Topic Packs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <MicroPackPlayer
            key={microPacks[activePackIdx]?.id || "default-pack"}
            pack={microPacks[activePackIdx] || DEFAULT_MICRO_PACKS[0]}
            allPacks={microPacks}
            embedded
          />
        </div>
      </section>

      {/* SECTION 1: CURSOR-REACTIVE KINETIC 3D HERO */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={() => setHeroSpot((s) => ({ ...s, active: false }))}
        className="relative overflow-hidden pt-7 pb-10 sm:pt-11 sm:pb-14 bg-hero-grid"
      >
        {/* Cursor-Tracking Interactive Ambient Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: heroSpot.active ? 1 : 0,
            background: `radial-gradient(560px circle at ${heroSpot.x}px ${heroSpot.y}px, rgba(37, 99, 235, 0.13), transparent 70%)`,
          }}
        />

        {/* Ambient Floating Studio Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/5 h-96 w-96 rounded-full bg-blue-500/18 blur-[110px] animate-orb-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 right-1/6 h-80 w-80 rounded-full bg-[#C9F269]/35 blur-[110px] animate-orb-reverse"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT KINETIC HERO STAGE (7 COLS) */}
            <SpotlightCard
              maxTilt={2}
              className="lg:col-span-7 rounded-[34px] bg-white/95 dark:bg-[#121A2B]/95 backdrop-blur-md border border-black/[0.06] dark:border-white/[0.08] shadow-[0_24px_64px_-20px_rgba(20,27,94,0.16)] p-7 sm:p-10"
            >
              <div className="h-full flex flex-col justify-between gap-7">
                <div className="space-y-5">
                  {/* Live Pulse Badges */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3.5 py-1 text-xs font-bold shadow-xs">
                      <Zap className="h-3.5 w-3.5 fill-current" /> 2026 Year-End Edition
                    </span>
                    <a
                      href="#reel"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#141B5E]/5 dark:bg-white/10 hover:bg-[#2563EB]/10 px-3 py-1 text-xs font-bold text-[#141B5E] dark:text-slate-200 transition-colors"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] animate-pulse" />
                      Jan–Dec 2026 Interactive Reel ↓
                    </a>
                  </div>

                  {/* 3D Flip-Word Kinetic Display Headline */}
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[#141B5E] dark:text-white">
                    Master 2026{" "}
                    <span
                      key={wordIdx}
                      className="animate-word-flip inline-block rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white px-3.5 py-0.5 shadow-[0_10px_25px_-8px_rgba(37,99,235,0.65)]"
                    >
                      {KINETIC_FLIP_WORDS[wordIdx]}
                    </span>{" "}
                    in Crisp 15–20 Min Visual Sprints
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    Ditch 3-hour boring marathons and 400-page Telegram PDFs. Every high-yield video lesson pairs with a{" "}
                    <strong className="text-[#141B5E] dark:text-white">
                      swipeable mobile Slide E-Book
                    </strong>
                    , Daily 5-MCQ streak, and a 1-page Exam-Eve Cram Sheet.
                  </p>

                  {/* Magnetic Primary CTA + Free Preview CTA */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <MagneticWrap strength={0.22}>
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={openCheckout}
                        className="relative overflow-hidden group shadow-[0_14px_32px_-8px_rgba(37,99,235,0.6)]"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-btn-shimmer"
                        />
                        <span className="relative z-10 inline-flex items-center gap-2">
                          Enroll Now — ₹{activePriceInr}
                          {course.originalPriceInr > activePriceInr && (
                            <span className="text-xs line-through opacity-75">
                              ₹{course.originalPriceInr}
                            </span>
                          )}
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </Button>
                    </MagneticWrap>

                    <Link href={previewHref}>
                      <Button
                        variant="outline"
                        size="lg"
                        className="hover:-translate-y-0.5 transition-transform bg-white dark:bg-transparent"
                      >
                        <Play className="h-4 w-4 fill-current text-[#2563EB]" />
                        Watch Free Sample
                      </Button>
                    </Link>
                  </div>

                  {/* Micro Trust Row */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      Instant Razorpay Unlock
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      3D Studio GST Invoice
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      UPSC • SSC • Banking • PSC
                    </span>
                  </div>
                </div>

                {/* Bottom 3 Tactile Feature Capsules */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-black/[0.05] dark:border-white/[0.08]">
                  <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
                    <span className="h-9 w-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#181A1F] dark:text-white">
                        {totalParts} Focused Parts
                      </p>
                      <p className="text-[11px] text-slate-500">{totalMinutes} mins zero-fluff</p>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
                    <span className="h-9 w-9 rounded-xl bg-emerald-500/12 text-emerald-600 flex items-center justify-center shrink-0">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#181A1F] dark:text-white">Slide E-Book</p>
                      <p className="text-[11px] text-slate-500">Paired with every part</p>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] p-3.5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
                    <span className="h-9 w-9 rounded-xl bg-violet-500/12 text-violet-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#181A1F] dark:text-white">1-Year Access</p>
                      <p className="text-[11px] text-slate-500">Phone + Laptop synced</p>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* RIGHT 3D ORBITAL 2026 REACTOR STAGE (5 COLS) */}
            <div className="lg:col-span-5">
              <HeroOrbitalStage
                previewHref={previewHref}
                firstPartTitle={firstPartTitle}
              />
            </div>
          </div>

          {/* ANIMATED IMPACT METRICS SPOTLIGHT STRIP */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {[
              {
                icon: Calendar,
                value: 12,
                suffix: " Months",
                label: "Complete Jan–Dec 2026",
                accent: "text-[#2563EB] bg-blue-600/10",
              },
              {
                icon: Layers,
                value: totalSlides || 60,
                suffix: "+ Slides",
                label: "Swipeable Visual E-Books",
                accent: "text-emerald-600 bg-emerald-500/12",
              },
              {
                icon: TrendingUp,
                value: 10,
                suffix: "× Faster",
                label: "Revision vs 400-Page PDFs",
                accent: "text-violet-600 bg-violet-500/12",
              },
              {
                icon: Smartphone,
                value: 2,
                suffix: " Devices",
                label: "Mobile + Desktop Access",
                accent: "text-amber-600 bg-amber-500/15",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <SpotlightCard
                  key={stat.label}
                  maxTilt={5}
                  className="rounded-[24px] bg-white/95 dark:bg-[#121A2B]/95 border border-black/[0.05] dark:border-white/[0.08] p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${stat.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-serif text-2xl sm:text-3xl font-bold text-[#141B5E] dark:text-white leading-none">
                        <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: DUAL-VELOCITY COUNTER-ANGLED KINETIC TICKER RIBBONS */}
      <section aria-label="Exam & Topic Coverage Ticker" className="py-5 overflow-hidden space-y-2.5">
        {/* Top Royal Navy + Lime Volt Ribbon (-0.7deg) */}
        <div className="-rotate-1 scale-[1.02] bg-[#141B5E] text-white py-3 shadow-md border-y border-white/10 overflow-hidden">
          <div className="flex w-max animate-marquee gap-6 items-center">
            {[...RIBBON_EXAMS, ...RIBBON_EXAMS, ...RIBBON_EXAMS].map((tag, i) => (
              <span
                key={`ex-${i}`}
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap"
              >
                <Zap className="h-3.5 w-3.5 text-[#C9F269] fill-[#C9F269]" />
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Crisp Glass RibbonScrolling Opposite Direction (+0.6deg) */}
        <div className="rotate-1 scale-[1.02] bg-white dark:bg-[#121A2B] py-3 shadow-xs border-y border-black/[0.06] dark:border-white/10 overflow-hidden">
          <div className="flex w-max animate-marquee-reverse gap-5 items-center">
            {[...RIBBON_THEMES, ...RIBBON_THEMES, ...RIBBON_THEMES].map((topic, i) => (
              <span
                key={`th-${i}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#F2F3F7] dark:bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#141B5E] dark:text-slate-200 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                {topic}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE JAN -> DEC 2026 CHRONO-SCRUBBER & 3D COVERFLOW */}
      <RevealOnScroll>
        <section id="reel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <TimelineScrubber2026 onEnrollClick={openCheckout} />
        </section>
      </RevealOnScroll>

      {/* SECTION 4: INTERACTIVE PERSONAL STUDY BLUEPRINT SIMULATOR */}
      <RevealOnScroll>
        <section id="planner" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <StudyPlanSimulator onEnrollClick={openCheckout} />
        </section>
      </RevealOnScroll>

      {/* SECTION 5: PEEK INSIDE THE 3D STUDENT STUDIO */}
      <RevealOnScroll>
        <section id="studio" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <StudioPreviewShowcase onEnrollClick={openCheckout} />
        </section>
      </RevealOnScroll>

      {/* SECTION 6: INTERACTIVE OLD WAY VS INSTANTKA BENCHMARK */}
      <RevealOnScroll>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ComparisonShowcase />
        </section>
      </RevealOnScroll>

      {/* SECTION 7: 3D FLOATING SMARTPHONE SLIDE SIMULATOR & 3D FLIP FLASHCARDS */}
      <section id="mobile-slides" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <RevealOnScroll>
          <div className="rounded-[34px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-10 shadow-sm">
            <HomeSlidePreview />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="rounded-[34px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-10 shadow-sm">
            <InteractiveFlashcardShowcase />
          </div>
        </RevealOnScroll>
      </section>

      {/* SECTION 8: LIVE 30-SECOND 2026 CURRENT AFFAIRS MINI-QUIZ */}
      <RevealOnScroll>
        <section id="quiz" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <HomeMiniQuiz onEnrollClick={openCheckout} />
        </section>
      </RevealOnScroll>

      {/* SECTION 9: CURSOR-SPOTLIGHT WHAT YOU GET INSIDE BENTO */}
      <RevealOnScroll>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <Badge variant="amber">Everything Unlocked After Enrollment</Badge>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141B5E] dark:text-white mt-2">
                What You Get Inside the 2026 Course
              </h2>
            </div>
            {user ? (
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Open My Dashboard →
              </Link>
            ) : (
              <Link href="/login" className="text-sm font-semibold text-[#2563EB] hover:underline">
                Sign In to Access Your Account →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: PlayCircle,
                title: `${totalParts} Crisp HD Video Lessons`,
                desc: `All ${totalMinutes} minutes of focused 15–20 min classes covering Jan–Dec 2026 Current Affairs with resume playback.`,
                accent: "bg-blue-600/10 text-blue-600",
              },
              {
                icon: Layers,
                title: `Mobile Slide E-Books (${totalSlides || 60}+ Slides)`,
                desc: "Every lesson pairs with a visual, swipe-friendly Slide E-Book designed for 3-minute revision on your phone.",
                accent: "bg-emerald-500/12 text-emerald-600",
              },
              {
                icon: Flame,
                title: "Daily 5-MCQ Check-In & 3D Radar",
                desc: "Build your daily revision streak, spot weak themes on your 3D Mastery Radar, and climb the Star Ladder.",
                accent: "bg-amber-500/15 text-amber-600",
              },
              {
                icon: FileText,
                title: "Private Notes & Exam-Eve Cram Sheet",
                desc: "Write private lesson notes and star tricky dates, articles & schemes into a one-page last-night cram sheet.",
                accent: "bg-violet-500/12 text-violet-600",
              },
              {
                icon: Smartphone,
                title: "2-Device Access (Mobile + Laptop)",
                desc: "Watch smoothly on your phone while commuting and on laptop at your study desk for 12 full months.",
                accent: "bg-sky-500/12 text-sky-600",
              },
              {
                icon: Award,
                title: "Instant GST Tax Invoice & Free Updates",
                desc: "Download your branded GST Tax Invoice immediately and get all new 2026 year-end lesson additions free.",
                accent: "bg-rose-500/12 text-rose-600",
              },
            ].map((feat, i) => {
              const Icon = feat.icon;
              return (
                <RevealOnScroll key={feat.title} delayMs={i * 65}>
                  <SpotlightCard
                    maxTilt={6}
                    className="h-full rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 shadow-sm"
                  >
                    <div className="space-y-3">
                      <span
                        className={`inline-flex h-11 w-11 rounded-2xl items-center justify-center ${feat.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="text-lg font-bold text-[#141B5E] dark:text-white">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>
      </RevealOnScroll>

      {/* SECTION 10: LIVE COURSE CURRICULUM BENTO */}
      <RevealOnScroll>
        <section id="curriculum" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="amber">Full Syllabus Included</Badge>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141B5E] dark:text-white mt-2">
                Inside the 2026 Year-End Course
              </h2>
            </div>
            <p className="text-sm font-semibold text-slate-500">
              {totalParts} focused video lessons • {totalMinutes} minutes total
            </p>
          </div>

          <div className="space-y-4">
            {course.chapters.map((ch) => {
              const isOpen = openChapterId === ch.id;
              return (
                <div
                  key={ch.id}
                  className="rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenChapterId(isOpen ? "" : ch.id)}
                    className="w-full p-5 sm:px-7 flex items-center justify-between text-left hover:bg-[#F8F9FB] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-[#141B5E] dark:text-white">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ch.parts.length} Video Lessons + Slide-Style E-Book
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] border-t border-black/[0.05] dark:border-white/[0.06] animate-fade-slide-up">
                      {ch.parts.map((pt) => (
                        <div
                          key={pt.id}
                          className="p-4 sm:px-7 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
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
                                {Math.round(pt.durationSeconds / 60)} mins • {pt.ebookPagesCount}{" "}
                                E-Book Slides
                              </p>
                            </div>
                          </div>
                          {pt.isFreePreview ? (
                            <Link
                              href={
                                user
                                  ? `/course/${pt.id}`
                                  : `/login?next=${encodeURIComponent(`/course/${pt.id}`)}`
                              }
                            >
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
      </RevealOnScroll>

      {/* SECTION 11: WORD RAIN FREE ARCADE + INTERACTIVE DRAG-SLIDER STAR LADDER */}
      <RevealOnScroll>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Tilt3DCard
              maxTilt={8}
              className="lg:col-span-6 rounded-[28px] bg-gradient-to-br from-[#141B5E] via-[#2563EB] to-[#0F172A] p-7 sm:p-8 text-white shadow-xl flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-1 text-xs font-bold">
                  <Gamepad2 className="h-3.5 w-3.5" /> Premium Revision Arcade
                </span>
                <h2 className="font-serif text-3xl font-bold leading-tight">
                  Play Word Rain — 60-Second GK &amp; Vocab Sprint
                </h2>
                <p className="text-sm text-white/80 leading-relaxed">
                  Included exclusively for Premium members inside your Student Dashboard. Catch the right answers before they hit the ground.
                </p>
              </div>
              <div>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={openCheckout}
                  className="bg-white text-[#141B5E] hover:bg-[#C9F269]"
                >
                  Unlock Word Rain with Premium <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Tilt3DCard>

            <div className="lg:col-span-6">
              <StarLadder completedCount={3} totalCount={Math.max(4, totalParts || 6)} />
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* SECTION 12: ASPIRANT FEEDBACK 3D BENTO WALL */}
      <RevealOnScroll>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="violet">Built for Focused Aspirants</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141B5E] dark:text-white">
              Why Aspirants Prefer Crisp 15-Minute Mastery
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ASPIRANT_VOICES.map((voice, idx) => (
              <RevealOnScroll key={voice.name} delayMs={idx * 80}>
                <SpotlightCard
                  maxTilt={6}
                  className="h-full rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-6 shadow-sm"
                >
                  <div className="h-full flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[0, 1, 2, 3, 4].map((star) => (
                          <Star key={star} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        &ldquo;{voice.quote}&rdquo;
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-black/[0.05] dark:border-white/[0.08]">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269]/40 dark:bg-[#C9F269]/15 text-[#141B5E] dark:text-[#C9F269] px-3 py-1 text-[11px] font-bold">
                        <Sparkles className="h-3 w-3" /> {voice.highlight}
                      </span>
                      <div className="flex items-center gap-3">
                        <span
                          className={`h-9 w-9 rounded-full bg-gradient-to-br ${voice.accent} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                        >
                          {voice.initials}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#141B5E] dark:text-white">
                            {voice.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{voice.exam}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* SECTION 13: ROTATING ELECTRIC BORDER-BEAM FLAGSHIP PRICING CARD */}
      <RevealOnScroll>
        <section id="buy" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="relative p-[2.5px] rounded-[34px] overflow-hidden shadow-[0_28px_72px_-20px_rgba(37,99,235,0.32)]">
            {/* Rotating Conic Electric Border Beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[100%] bg-[conic-gradient(from_0deg,#2563EB_0deg,#C9F269_120deg,transparent_220deg,#38BDF8_300deg,#2563EB_360deg)] animate-border-beam"
            />

            <div className="relative rounded-[32px] bg-white dark:bg-[#121A2B] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#C9F269] text-[#141B5E] px-3 py-1 text-xs font-bold">
                    <Zap className="h-3.5 w-3.5 inline mr-1" />
                    Save {savingsPct}% Launch Offer
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    One-time payment • No auto-renewal
                  </span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141B5E] dark:text-white">
                  {course.title}
                </h2>

                <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {[
                    `All ${totalParts} crisp 15–20 min HD video lessons`,
                    "Mobile-first Slide E-Book paired with every lesson",
                    "Private synced revision notes, Cram Sheet & Daily 5-MCQ",
                    "1 full year access on up to 2 devices + GST Tax Invoice",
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
                        <p className="font-mono text-lg font-bold text-[#141B5E] dark:text-white">
                          {String(t.v).padStart(2, "0")}
                        </p>
                        <p className="text-[10px] text-slate-400 uppercase">{t.l}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <div className="flex items-baseline justify-center gap-2.5">
                    <span className="text-4xl sm:text-5xl font-bold text-[#141B5E] dark:text-white">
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

                <MagneticWrap strength={0.16} className="w-full">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full relative overflow-hidden"
                    onClick={openCheckout}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-btn-shimmer"
                    />
                    <span className="relative z-10 inline-flex items-center gap-2">
                      Enroll Now — ₹{activePriceInr} <ArrowRight className="h-4 w-4" />
                    </span>
                  </Button>
                </MagneticWrap>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
                  <Award className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>UPI, Cards, NetBanking via Razorpay</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* SECTION 14: LATEST 2026 CURRENT AFFAIRS STUDY BRIEFS (SEO BLOG PREVIEW) */}
      <RevealOnScroll>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <Badge variant="amber">
                <Newspaper className="h-3.5 w-3.5" /> Free Current Affairs Briefs
              </Badge>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#141B5E] dark:text-white mt-2">
                Read High-Yield 2026 Exam Guides
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] hover:underline"
            >
              Explore All 10 Study Guides <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredBlogs.map((post, i) => (
              <RevealOnScroll key={post.slug} delayMs={i * 75}>
                <Link href={`/blog/${post.slug}`} className="block h-full group">
                  <Tilt3DCard
                    maxTilt={6}
                    className="h-full rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className={`h-24 bg-gradient-to-r ${post.gradient} p-5 flex items-end justify-between text-white`}
                      >
                        <span className="rounded-full bg-white/20 backdrop-blur-xs px-3 py-0.5 text-[11px] font-bold">
                          {post.category}
                        </span>
                        <span className="text-[11px] font-mono text-white/90">
                          {post.readMinutes} min read
                        </span>
                      </div>
                      <div className="p-5 space-y-2.5">
                        <h3 className="font-bold text-base text-[#141B5E] dark:text-white leading-snug group-hover:text-[#2563EB] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB]">
                        Read Guide{" "}
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Tilt3DCard>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* SECTION 15: FAQ BENTO */}
      <RevealOnScroll>
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
          <h2 className="font-serif text-3xl font-bold text-center text-[#141B5E] dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden shadow-xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full p-5 flex items-center justify-between text-left font-semibold text-sm text-[#181A1F] dark:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform duration-300 shrink-0 ${open ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed animate-fade-slide-up">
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
      </RevealOnScroll>

      {/* Sticky Mobile Buy Bar */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl bg-[#141B5E] text-white p-3 shadow-2xl flex items-center justify-between gap-3">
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
        courseId={course.id}
        courseTitle={course.title}
        priceInr={activePriceInr}
        originalPriceInr={course.originalPriceInr}
      />
      <ConsentBanner />
    </div>
  );
}
