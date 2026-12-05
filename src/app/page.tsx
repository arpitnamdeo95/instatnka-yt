"use client";

import React, { useEffect, useState } from "react";
import {
  Play,
  CheckCircle2,
  Clock,
  BookOpen,
  ShieldCheck,
  ChevronDown,
  MessageCircle,
  Award,
  Sparkles,
  Lock,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { DEMO_SINGLE_COURSE, type SingleCourseData } from "@/lib/course-data";
import { trackMetaEvent } from "@/lib/meta";
import Link from "next/link";
import { RainingWords } from "@/components/sales/RainingWords";
import { Crest3DContainer } from "@/components/3d/Crest3DContainer";
import { InteractiveFlashcardShowcase } from "@/components/sales/InteractiveFlashcardShowcase";
import { CheckoutModal } from "@/components/sales/CheckoutModal";
import { ConsentBanner } from "@/components/sales/ConsentBanner";
import { Mascot } from "@/components/ui/Mascot";
import { StarLadder } from "@/components/ui/StarLadder";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";

export default function SalesLandingPage() {
  const [course, setCourse] = useState<SingleCourseData>(DEMO_SINGLE_COURSE);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        if (d.course) setCourse(d.course);
      })
      .catch(() => {});
  }, []);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    mins: number;
    secs: number;
    expired: boolean;
  }>({ days: 0, hours: 0, mins: 0, secs: 0, expired: false });

  // Real countdown to admin-set end date (reverts price if expired)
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
  const totalParts = course.chapters.reduce((acc, ch) => acc + ch.parts.length, 0);

  const openCheckout = () => {
    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-cream text-ink pb-24 md:pb-0">
      {/* SECTION 1: HERO (WordCrest-Inspired Royal Navy + Dynamic Background) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-2 to-[#0D172B] text-cream pt-10 pb-16 sm:pt-14 sm:pb-20">
        <RainingWords />

        {/* Subtle Kerala/Tamil Temple Arch & Nilavilakku Gold Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge className="bg-gold/20 text-gold border border-gold/40">
              <Sparkles className="h-3.5 w-3.5" /> {brandConfig.name} • Year-End 2026 Edition
            </Badge>

            <h1 className="font-serif text-3xl sm:text-5xl leading-[1.12] text-cream">
              Master All of <span className="text-gold italic">2026 Current Affairs</span> in Crisp 15–20 Min Lessons
            </h1>

            <p className="text-sm sm:text-base text-sage leading-relaxed max-w-xl">
              {course.subtitle} Designed for fast mobile revision—no 3-hour boring marathons, no scattered Telegram PDFs.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={openCheckout}
                className="w-full sm:w-auto text-base"
              >
                Enroll Now — ₹{activePriceInr}
              </Button>
              <a href="#preview" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-cream/35 text-cream hover:bg-white/10 hover:text-cream"
                >
                  <Play className="h-4 w-4 fill-current text-gold" /> Watch Free Preview
                </Button>
              </a>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs text-cream/80">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-gold" /> {totalParts} Focused Parts (15–20 min each)
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-gold" /> Slide-Style E-Book Included
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-gold" /> 2-Device Access
              </span>
            </div>
          </div>

          {/* Interactive 3D Knowledge Crest + Free Preview Toggle */}
          <div id="preview" className="lg:col-span-5 space-y-4">
            <Crest3DContainer />

            <div className="rounded-2xl border border-gold/30 bg-forest-dark/90 p-3 shadow-xl">
              {previewPlaying ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <iframe
                    className="absolute inset-0 h-full w-full"
                    src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1"
                    title="Free Preview Lesson"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewPlaying(true);
                    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
                  }}
                  className="w-full flex items-center justify-between gap-3 px-2 py-1.5 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 rounded-full bg-terracotta text-cream flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-gold">
                        Free Sample Lesson
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-cream">
                        Watch Part 1 Preview (16 mins)
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-gold/20 text-gold border border-gold/40">Free</Badge>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE 4-STEP METHOD (WordCrest-Inspired) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-peacock font-bold">
              How It Works
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-forest">
              4 Simple Steps for Every Lesson
            </h2>
          </div>
          <Mascot mood="happy" className="w-16 h-16 shrink-0" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: "01", title: "Watch 15m Video", desc: "Crisp visual breakdown of 2026 Current Affairs." },
            { step: "02", title: "Flip 3D Cards", desc: "Lock facts into memory with audio & mnemonics." },
            { step: "03", title: "Read Slide E-Book", desc: "Swipe through high-contrast summary slides." },
            { step: "04", title: "Climb Star Ladder", desc: "Track New → Growing → Mastered progress." },
          ].map((s) => (
            <Card key={s.step} hover className="p-5 space-y-2 bg-cream-2">
              <span className="inline-block rounded-lg bg-forest text-gold px-2.5 py-1 font-mono text-xs font-bold">
                Step {s.step}
              </span>
              <h3 className="font-serif text-lg text-forest">{s.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE 3D FLASHCARD SHOWCASE */}
      <div className="bg-cream bg-editorial-dots border-y border-forest/10">
        <InteractiveFlashcardShowcase />
      </div>

      {/* SECTION 4: WORD RAIN GAME & STAR LADDER TEASER */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <Card className="p-6 bg-forest text-cream border-none space-y-4">
          <Badge className="bg-gold/25 text-gold border border-gold/40">
            Learn First, Play Next
          </Badge>
          <h2 className="font-serif text-2xl sm:text-3xl text-cream">
            Try the Free &ldquo;Word Rain&rdquo; Recall Game
          </h2>
          <p className="text-sm text-sage leading-relaxed">
            Catch falling 2026 Current Affairs keywords before they land. Works instantly with zero signup.
          </p>
          <Link href="/word-rain" className="inline-block">
            <Button variant="primary" size="md">
              Play Word Rain Free
            </Button>
          </Link>
        </Card>

        <StarLadder completedCount={2} totalCount={6} />
      </section>

      {/* SECTION 5: PROBLEM & BENEFITS */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-terracotta font-bold">
            Why This Course?
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl text-forest">
            Stop Wasting Hours on 100-Page PDFs Before Exam Day
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: "15–20 Min Focused Parts",
              desc: "Each month is broken into bite-sized parts so you can finish a complete topic during a bus ride or tea break.",
            },
            {
              title: "Visual Slide E-Book",
              desc: "Read clean, high-contrast summary slides right after every video—remembered where you stopped automatically.",
            },
            {
              title: "Exam-Targeted Coverage",
              desc: "Covers Appointments, Union Budget, Govt Schemes, Awards, Sports, ISRO, and Summits asked in 2026 exams.",
            },
          ].map((b) => (
            <Card key={b.title} className="p-6 space-y-2">
              <CheckCircle2 className="h-6 w-6 text-peacock" />
              <h3 className="font-serif text-xl text-forest">{b.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{b.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 3: WHAT'S INSIDE (Chapters & Parts) */}
      <section className="bg-cream-2 border-y border-forest/10 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-peacock font-bold">
              Course Curriculum
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-forest">
              What&apos;s Inside ({course.chapters.length} Chapters • {totalParts} Parts + E-Book)
            </h2>
          </div>

          <div className="space-y-4">
            {course.chapters.map((ch) => (
              <Card key={ch.id} className="p-5 space-y-3 bg-cream">
                <h3 className="font-serif text-lg sm:text-xl text-forest">{ch.title}</h3>
                <div className="space-y-2">
                  {ch.parts.map((pt) => (
                    <div
                      key={pt.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-forest/10 bg-cream-2 px-4 py-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        {pt.isFreePreview ? (
                          <Play className="h-4 w-4 text-terracotta shrink-0" />
                        ) : (
                          <Lock className="h-4 w-4 text-muted shrink-0" />
                        )}
                        <span className="font-medium text-forest">{pt.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono text-muted">
                          {Math.round(pt.durationSeconds / 60)}m
                        </span>
                        {pt.isFreePreview && <Badge variant="amber">Free Preview</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHO IT IS FOR & ABOUT TEAM */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <h2 className="font-serif text-2xl text-forest">Who This Course Is For</h2>
          <ul className="space-y-2.5 text-sm text-ink">
            {[
              "SSC CGL, CHSL, MTS & CPO aspirants targeting 2026–27 tiers",
              "Railway RRB NTPC & Group D candidates needing quick GA revision",
              "State PSC & Police exam students short on time before exam day",
              "Anyone tired of bulky monthly magazines and unorganized PDFs",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-peacock shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 space-y-3 bg-forest text-cream border-none">
          <Award className="h-7 w-7 text-gold" />
          <h2 className="font-serif text-2xl text-cream">About {brandConfig.name} Team</h2>
          <p className="text-sm text-sage leading-relaxed">
            Built by competitive-exam educators and memory-technique specialists who have mentored thousands of SSC and Railway qualifiers. Every lesson is scripted to maximize retention per minute.
          </p>
        </Card>
      </section>

      {/* SECTION 6: PRICE CARD WITH REAL COUNTDOWN */}
      <section id="buy" className="max-w-lg mx-auto px-4 sm:px-6 py-10">
        <Card className="p-7 border-2 border-forest bg-cream-2 shadow-[8px_10px_0px_rgba(13,46,32,0.14)] space-y-5 text-center">
          <Badge variant="amber" className="mx-auto">
            {timeLeft.expired ? "Standard Course Price" : "Year-End Launch Offer"}
          </Badge>

          <h2 className="font-serif text-2xl sm:text-3xl text-forest">
            {course.title}
          </h2>

          <div className="flex items-baseline justify-center gap-3">
            <span className="font-serif text-5xl text-forest">₹{activePriceInr}</span>
            {!timeLeft.expired && (
              <span className="text-xl text-muted line-through">
                ₹{course.originalPriceInr}
              </span>
            )}
          </div>

          {!timeLeft.expired && course.countdownEndAt && (
            <div className="rounded-2xl bg-forest text-cream p-3.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-gold mb-1.5">
                Offer Ends In
              </p>
              <div className="grid grid-cols-4 gap-2 font-mono text-lg font-bold">
                <div>{String(timeLeft.days).padStart(2, "0")}d</div>
                <div>{String(timeLeft.hours).padStart(2, "0")}h</div>
                <div>{String(timeLeft.mins).padStart(2, "0")}m</div>
                <div>{String(timeLeft.secs).padStart(2, "0")}s</div>
              </div>
            </div>
          )}

          <Button variant="primary" size="lg" className="w-full" onClick={openCheckout}>
            Buy Course Now — ₹{activePriceInr}
          </Button>

          <p className="text-xs text-muted">
            One-time payment • {course.accessDurationMonths ?? "Lifetime"} months access • Instant email login
          </p>
        </Card>
      </section>

      {/* SECTION 7: FAQ & REFUND SUMMARY */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl text-forest text-center">
          Frequently Asked Questions
        </h2>
        {[
          {
            q: "How do I access the course after paying?",
            a: "Immediately after UPI/card payment, your account is created automatically and an access login link is sent to your email. You can start watching Part 1 right away.",
          },
          {
            q: "Can I watch on my phone and laptop?",
            a: "Yes! Up to 2 devices are allowed per account (1 active video stream at a time to prevent piracy).",
          },
          {
            q: "Can I download the e-book PDF?",
            a: "To protect creator content, the e-book opens inside our fast slide-style viewer with swipe and zoom—no external PDF download is required.",
          },
          {
            q: "What is the refund policy?",
            a: "Please see our Refund Policy page for full terms. Eligible refund requests can be raised via support email or WhatsApp.",
          },
        ].map((item, idx) => (
          <Card key={item.q} className="p-4">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full flex items-center justify-between text-left font-semibold text-sm text-forest cursor-pointer"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  openFaq === idx ? "rotate-180" : ""
                }`}
              />
            </button>
            {openFaq === idx && (
              <p className="mt-2.5 text-xs sm:text-sm text-muted leading-relaxed">
                {item.a}
              </p>
            )}
          </Card>
        ))}
      </section>

      {/* Floating WhatsApp Support Button */}
      <a
        href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
          `Hi, I have a question about ${course.title}`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Support"
        className="fixed bottom-20 md:bottom-6 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 text-white px-4 py-3 text-xs font-bold shadow-lg hover:bg-emerald-700"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Help</span>
      </a>

      {/* Sticky Bottom Buy Now Bar on Mobile */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-cream-2 border-t border-forest/15 px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_18px_rgba(13,46,32,0.12)]">
        <div>
          <p className="text-[11px] font-mono text-muted line-through">
            ₹{course.originalPriceInr}
          </p>
          <p className="font-serif text-xl text-forest leading-none">
            ₹{activePriceInr}
          </p>
        </div>
        <Button variant="primary" size="md" className="flex-1" onClick={openCheckout}>
          Buy Now • Instant Access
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
