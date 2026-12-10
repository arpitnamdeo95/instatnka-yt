"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, Lock, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CheckoutModal } from "@/components/sales/CheckoutModal";

interface PremiumFeatureGateProps {
  featureName: string;
  description: string;
  children: React.ReactNode;
}

export function PremiumFeatureGate({
  featureName,
  description,
  children,
}: PremiumFeatureGateProps) {
  const [loading, setLoading] = useState(true);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [priceInr, setPriceInr] = useState(499);
  const [originalPriceInr, setOriginalPriceInr] = useState(999);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        setHasPurchased(Boolean(d.hasPurchased));
        if (d.course?.priceInr) setPriceInr(d.course.priceInr);
        if (d.course?.originalPriceInr) setOriginalPriceInr(d.course.originalPriceInr);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F2F3F7] dark:bg-[#0B101B] p-6">
        <div className="rounded-3xl bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 p-8 text-center space-y-2 shadow-sm">
          <div className="h-8 w-8 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Checking your Premium access...</p>
        </div>
      </div>
    );
  }

  if (hasPurchased) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[80vh] bg-[#F2F3F7] dark:bg-[#0B101B] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.06] dark:border-white/10 shadow-[0_24px_60px_-20px_rgba(20,27,94,0.22)] p-7 sm:p-9 text-center space-y-6">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-[#141B5E] flex items-center justify-center shadow-lg">
          <Crown className="h-8 w-8 fill-current" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-3 py-1 text-xs font-extrabold">
            <Lock className="h-3.5 w-3.5" /> Premium Members Only
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#141B5E] dark:text-white">
            Unlock {featureName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F6F7FA] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] p-4 text-left space-y-2 text-xs text-slate-700 dark:text-slate-200">
          {[
            "Full 2026 Current Affairs HD Video Lessons & Slide E-Books",
            "Unlimited Word Rain Arcade & 3D Spaced-Repetition Flashcards",
            "Daily 5-MCQ Streak Drills & Exam-Eve Cram Sheet",
            "1-Year Access on 2 Devices + VIP Premium Profile & GST Invoice",
          ].map((perk) => (
            <div key={perk} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{perk}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            onClick={() => setCheckoutOpen(true)}
            className="w-full sm:w-auto"
          >
            <Crown className="h-4 w-4" /> Buy Premium — ₹{priceInr}{" "}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        priceInr={priceInr}
        originalPriceInr={originalPriceInr}
      />
    </div>
  );
}
