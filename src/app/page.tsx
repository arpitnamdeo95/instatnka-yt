"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Clock,
  ShieldCheck,
  ChevronDown,
  MessageCircle,
  Award,
  Sparkles,
  Lock,
  ArrowRight,
  Zap,
  Check,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { DEMO_SINGLE_COURSE, type SingleCourseData } from "@/lib/course-data";
import { trackMetaEvent } from "@/lib/meta";
import { HeroInteractiveStage } from "@/components/sales/HeroInteractiveStage";
import { HomeSlidePreview } from "@/components/sales/HomeSlidePreview";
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

  // Load live course pricing & curriculum from Supabase when connected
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

  // Real countdown to admin-set end date (reverts price automatically if expired)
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

  const openCheckout = () => {
    trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-cream text-ink pb-24 md:pb-0">
      {/* SECTION 1: STUDIO-GRADE HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B1528] via-[#132342] to-[#1A2F56] text-cream pt-10 pb-16 sm:pt-16 sm:pb-24">
        {/* Clean Ambient Lighting (no noisy clutter over text) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/4 h-96 w-96 rounded-full bg-peacock/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-gold/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 backdrop-blur-xs px-3.5 py-1.5 text-xs font-semibold text-gold">
              <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
              <span>{brandConfig.name} • 2026 Year-End Edition</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] tracking-tight text-cream">
              Master All of{" "}
              <span className="bg-gradient-to-r from-gold via-[#FFD479] to-terracotta bg-clip-text text-transparent italic">
                2026 Current Affairs.
              </span>{" "}
              Remember Every Fact.
            </h1>

            <p className="text-base sm:text-lg text-sage leading-relaxed max-w-xl">
              {course.subtitle} Skip 3-hour marathons and messy PDFs—revise the entire year in crisp, exam-focused lessons built for your phone.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={openCheckout}
                className="w-full sm:w-auto text-base shadow-[0_12px_30px_rgba(232,93,63,0.4)]"
              >
                Enroll Now — ₹{activePriceInr}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a href="#preview" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/25 bg-white/5 text-cream hover:bg-white/15 hover:text-cream"
                >
                  <Play className="h-4 w-4 fill-current text-gold" /> Watch Free Preview
                </Button>
              </a>
            </div>

            {/* Clean Trust Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/12 max-w-lg">
              <div>
                <p className="font-serif text-2xl sm:text-3xl text-gold leading-none">
                  {totalParts}
                </p>
                <p className="text-[11px] font-mono uppercase tracking-wider text-sage mt-1.5">
                  Focused Parts
                </p>
              </div>
              <div className="border-l border-white/12 pl-4">
                <p className="font-serif text-2xl sm:text-3xl text-cream leading-none">
                  15–20m
                </p>
                <p className="text-[11px] font-mono uppercase tracking-wider text-sage mt-1.5">
                  Per Lesson
                </p>
              </div>
              <div className="border-l border-white/12 pl-4">
                <p className="font-serif text-2xl sm:text-3xl text-teal-300 leading-none">
                  E-Book
                </p>
                <p className="text-[11px] font-mono uppercase tracking-wider text-sage mt-1.5">
                  Slide Viewer
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive 3D Stage */}
          <div className="lg:col-span-6">
            <HeroInteractiveStage
              previewPlaying={previewPlaying}
              onPlayPreview={() => {
                setPreviewPlaying(true);
                trackMetaEvent({ eventName: "ViewContent", valueInr: activePriceInr });
              }}
              courseTitle={course.title}
            />
          </div>
        </div>
      </section>

      {/* EXAM & TOPIC MARQUEE STRIP */}
      <div className="bg-[#091224] border-y border-white/10 py-3.5 overflow-hidden select-none">
        <div className="flex w-max animate-marquee gap-6 items-center">
          {[
            "SSC CGL 2026",
            "RRB NTPC",
            "SSC CHSL",
            "State PSC",
            "Union Budget 2026–27",
            "ISRO Missions",
            "Padma Awards 2026",
            "Constitutional Articles",
            "GI Tags & National Parks",
            "Sports Trophies",
            "SSC CGL 2026",
            "RRB NTPC",
            "SSC CHSL",
            "State PSC",
            "Union Budget 2026–27",
            "ISRO Missions",
            "Padma Awards 2026",
            "Constitutional Articles",
            "GI Tags & National Parks",
            "Sports Trophies",
          ].map((tag, i) => (
            <span
              key={`${tag}-${i}`}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sage whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* SECTION 2: THE 4-STEP LEARNING METHOD */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-peacock font-bold">
              The InstantKA Method
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest leading-tight">
              4 Simple Steps for Every Lesson
            </h2>
            <p className="text-sm sm:text-base text-muted">
              A proven visual learning loop so facts stick without endless re-reading.
            </p>
          </div>
          <Mascot mood="happy" className="w-16 h-16 shrink-0" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Watch 15m Video",
              desc: "Crisp visual breakdown of 2026 appointments, budgets, schemes & awards.",
              accent: "border-t-terracotta",
            },
            {
              step: "02",
              title: "Flip 3D Cards",
              desc: "Lock facts into long-term memory with audio & mnemonic memory hooks.",
              accent: "border-t-gold",
            },
            {
              step: "03",
              title: "Swipe Slide E-Book",
              desc: "Revise clean, high-contrast summary slides right after every video.",
              accent: "border-t-peacock",
            },
            {
              step: "04",
              title: "Climb Star Ladder",
              desc: "Track New → Growing → Mastered progress automatically across chapters.",
              accent: "border-t-forest",
            },
          ].map((s) => (
            <Card
              key={s.step}
              hover
              className={`p-6 space-y-3 bg-cream-2 border-t-4 ${s.accent}`}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-forest text-gold font-mono text-xs font-bold">
                {s.step}
              </span>
              <h3 className="font-serif text-xl text-forest">{s.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE 3D FLASHCARD SHOWCASE */}
      <div className="bg-sand/50 border-y border-forest/10">
        <InteractiveFlashcardShowcase />
      </div>

      {/* SECTION 3B: INTERACTIVE SLIDE E-BOOK PREVIEW */}
      <HomeSlidePreview />

      {/* SECTION 3C: OLD WAY VS INSTANTKA METHOD COMPARISON */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 sm:p-7 bg-sand/60 border-forest/10 space-y-4">
            <Badge variant="default">The Old Way</Badge>
            <h3 className="font-serif text-2xl text-forest">Why Most Students Forget GK</h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>• Watching exhausting 3-hour YouTube marathons at 2x speed</li>
              <li>• Downloading 200-page Telegram PDFs that never get revised</li>
              <li>• Mixing up similar Articles, Schemes, and Awards in the exam hall</li>
              <li>• No way to track which chapters are mastered vs. weak</li>
            </ul>
          </Card>

          <Card className="p-6 sm:p-7 bg-forest text-cream border-2 border-gold/40 space-y-4 shadow-[0_18px_40px_rgba(20,35,65,0.2)]">
            <Badge className="bg-gold/25 text-gold border border-gold/40">
              The InstantKA Way
            </Badge>
            <h3 className="font-serif text-2xl text-cream">Built for Fast, Permanent Recall</h3>
            <ul className="space-y-2.5 text-sm text-sage">
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>15–20 minute crisp lessons you can finish anywhere</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>High-contrast Slide E-Books that remember your exact page</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>3D flashcards with audio pronunciation &amp; memory hooks</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>Visual Star Ladder showing real chapter-by-chapter mastery</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* SECTION 4: PLAY & PROGRESS BENTO */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-7 sm:p-8 bg-gradient-to-br from-forest to-forest-2 text-cream border-none flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <Badge className="bg-gold/20 text-gold border border-gold/40">
              <Zap className="h-3.5 w-3.5" /> Learn First, Play Next
            </Badge>
            <h2 className="font-serif text-3xl sm:text-4xl text-cream leading-tight">
              Try the Free &ldquo;Word Rain&rdquo; Recall Game
            </h2>
            <p className="text-sm sm:text-base text-sage leading-relaxed max-w-lg">
              Catch falling 2026 Current Affairs keywords before they land. Includes a Calm Pace mode and works instantly with zero signup.
            </p>
          </div>
          <div>
            <Link href="/word-rain" className="inline-block">
              <Button variant="primary" size="lg">
                Play Word Rain Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <StarLadder completedCount={2} totalCount={6} />
          <Card className="p-5 bg-cream-2 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase text-peacock font-bold">
                Built for Real Exams
              </p>
              <p className="font-serif text-lg text-forest mt-0.5">
                SSC CGL • CHSL • RRB NTPC • State PSC
              </p>
            </div>
            <Award className="h-8 w-8 text-gold shrink-0" />
          </Card>
        </div>
      </section>

      {/* SECTION 5: INTERACTIVE COURSE CURRICULUM */}
      <section className="bg-cream-2 border-y border-forest/10 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-terracotta font-bold">
              Complete Syllabus
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest">
              What&apos;s Inside the Course
            </h2>
            <p className="text-sm text-muted">
              {course.chapters.length} structured chapters • {totalParts} crisp video lessons + protected slide e-books.
            </p>
          </div>

          <div className="space-y-3.5">
            {course.chapters.map((ch) => {
              const isOpen = openChapterId === ch.id;
              return (
                <Card key={ch.id} className="overflow-hidden bg-cream">
                  <button
                    type="button"
                    onClick={() => setOpenChapterId(isOpen ? "" : ch.id)}
                    className="w-full p-5 flex items-center justify-between text-left hover:bg-sand/50 transition-colors cursor-pointer"
                  >
                    <div>
                      <h3 className="font-serif text-lg sm:text-xl text-forest">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        {ch.parts.length} video parts • Slide E-Book included
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-forest shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-forest/10 divide-y divide-forest/10 bg-cream-2">
                      {ch.parts.map((pt) => (
                        <div
                          key={pt.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-3">
                            {pt.isFreePreview ? (
                              <span className="h-7 w-7 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
                                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                              </span>
                            ) : (
                              <span className="h-7 w-7 rounded-full bg-sand text-muted flex items-center justify-center shrink-0">
                                <Lock className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <span className="font-medium text-forest">{pt.title}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono text-muted flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {Math.round(pt.durationSeconds / 60)}m
                            </span>
                            {pt.isFreePreview && <Badge variant="amber">Free</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: FLAGSHIP PRICING CARD */}
      <section id="buy" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <Badge variant="violet">
              <Sparkles className="h-3.5 w-3.5" /> One-Time Payment • No Subscription
            </Badge>
            <h2 className="font-serif text-3xl sm:text-4xl text-forest leading-tight">
              Everything You Need to Master 2026 Current Affairs
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Pay once via UPI, Card, or Netbanking. Your account is created automatically and access is emailed to you within seconds.
            </p>

            <ul className="space-y-3 text-sm text-ink pt-1">
              {[
                "All 2026 Year-End Video Parts (15–20 min focused lessons)",
                "Protected Slide-Style Revision E-Book with swipe & zoom",
                "Interactive 3D Flashcards & spaced-review memory hooks",
                "Resume from where you stopped + private per-part notes",
                "Use on up to 2 devices (Phone + Laptop) with GST invoice",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="h-5 w-5 rounded-full bg-peacock/15 text-peacock flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <Card className="overflow-hidden border-2 border-forest bg-cream-2 shadow-[0_24px_60px_rgba(20,35,65,0.14)]">
              <div className="bg-forest text-cream p-6 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-gold">
                    {timeLeft.expired ? "Standard Enrollment" : "Year-End Launch Offer"}
                  </p>
                  <h3 className="font-serif text-2xl text-cream mt-0.5">
                    {course.title}
                  </h3>
                </div>
                {!timeLeft.expired && savingsPct > 0 && (
                  <Badge className="bg-terracotta text-white border-none shrink-0">
                    Save {savingsPct}%
                  </Badge>
                )}
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-5xl text-forest">₹{activePriceInr}</span>
                  {!timeLeft.expired && (
                    <span className="text-xl text-muted line-through">
                      ₹{course.originalPriceInr}
                    </span>
                  )}
                  <span className="text-xs font-mono text-peacock font-semibold">
                    Incl. GST
                  </span>
                </div>

                {!timeLeft.expired && course.countdownEndAt && (
                  <div className="rounded-2xl bg-sand p-3.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-muted text-center mb-2">
                      Offer Ends In
                    </p>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { v: timeLeft.days, l: "Days" },
                        { v: timeLeft.hours, l: "Hrs" },
                        { v: timeLeft.mins, l: "Min" },
                        { v: timeLeft.secs, l: "Sec" },
                      ].map((t) => (
                        <div key={t.l} className="rounded-xl bg-cream-2 border border-forest/10 py-2">
                          <p className="font-mono text-lg font-bold text-forest leading-none">
                            {String(t.v).padStart(2, "0")}
                          </p>
                          <p className="text-[10px] text-muted mt-1">{t.l}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button variant="primary" size="lg" className="w-full text-base" onClick={openCheckout}>
                  Buy Course Now — ₹{activePriceInr}
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted">
                  <ShieldCheck className="h-4 w-4 text-peacock" />
                  <span>
                    Razorpay Secure UPI / Card • {course.accessDurationMonths ?? "Lifetime"} Months Access
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 7: FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 space-y-4">
        <div className="text-center space-y-1 pb-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-peacock font-bold">
            Got Questions?
          </span>
          <h2 className="font-serif text-3xl text-forest">
            Frequently Asked Questions
          </h2>
        </div>

        {[
          {
            q: "How do I access the course after paying?",
            a: "Immediately after UPI or card payment, your account is created automatically and a login link + receipt are sent to your email. You can start watching Part 1 right away.",
          },
          {
            q: "Can I watch on both my phone and laptop?",
            a: "Yes — up to 2 devices are allowed per account (1 active video stream at a time to protect course content).",
          },
          {
            q: "How does the Slide E-Book work?",
            a: "Every part includes high-contrast visual summary slides that open inside our swipe & zoom viewer and remember the exact page you stopped on.",
          },
          {
            q: "What is your refund policy?",
            a: "Please review our Refund Policy page in the footer for eligibility and timelines. Support is available anytime via email or WhatsApp.",
          },
        ].map((item, idx) => (
          <Card key={item.q} className="p-5 bg-cream-2">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full flex items-center justify-between text-left font-semibold text-sm sm:text-base text-forest cursor-pointer"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  openFaq === idx ? "rotate-180" : ""
                }`}
              />
            </button>
            {openFaq === idx && (
              <p className="mt-3 text-xs sm:text-sm text-muted leading-relaxed">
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
        className="fixed bottom-20 md:bottom-6 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 text-white px-4 py-3 text-xs font-bold shadow-lg hover:bg-emerald-700 transition-transform hover:scale-105"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Help</span>
      </a>

      {/* Sticky Bottom Buy Now Bar on Mobile */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-cream-2/95 backdrop-blur-md border-t border-forest/15 px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(20,35,65,0.12)]">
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
