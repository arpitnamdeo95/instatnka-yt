"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles, ShieldCheck, Tag } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { Button } from "@/components/ui/Button";
import { Card, Badge } from "@/components/ui/Card";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PricingPage() {
  const router = useRouter();
  const { t } = useLocale();
  const [coupon, setCoupon] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  const basePrice = 449;
  const finalPrice = Math.max(1, basePrice - appliedDiscount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    if (!code) return;

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, basePricePaise: basePrice * 100 }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCode(data.code);
        setAppliedDiscount(data.discountInr);
        setCouponMsg(`Coupon ${data.code} applied! ₹${data.discountInr} off.`);
      } else {
        setAppliedCode(null);
        setAppliedDiscount(0);
        setCouponMsg(data.error || "Invalid or expired coupon code.");
      }
    } catch {
      setCouponMsg("Could not validate coupon right now.");
    }
  };

  const handleCheckout = async () => {
    setPaying(true);
    setPayError("");

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: appliedCode || undefined }),
      });

      if (orderRes.status === 401) {
        router.push("/login?next=/pricing");
        return;
      }

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setPayError(
          orderData.error ||
            "Payment gateway not configured yet. Add Razorpay keys to .env.local."
        );
        setPaying(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setPayError("Failed to load Razorpay Checkout. Check your network.");
        setPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "InstantKA",
        description: "Yearly All-Access Pass (365 Days)",
        order_id: orderData.orderId,
        theme: { color: "#6366F1" },
        handler: () => {
          // Subscription activation happens via verified server webhook
          router.push("/account?payment=pending_verification");
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      });
      rzp.open();
    } catch {
      setPayError("Could not start checkout. Please try again.");
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <Badge variant="violet">
          <Sparkles className="h-3.5 w-3.5" /> 7-Day Free Trial Included
        </Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900">
          {t("home.pricingTitle")}
        </h1>
        <p className="text-slate-600 text-base sm:text-lg">
          {t("home.pricingSubtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card className="p-6 sm:p-8 border-2 border-[#6366F1] shadow-xl shadow-indigo-500/10">
          <div className="flex items-center justify-between mb-4">
            <span className="font-display text-lg font-bold text-indigo-700">
              {t("home.yearlyPlan")}
            </span>
            <Badge variant="teal">365 Days Access</Badge>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-display text-5xl font-extrabold text-slate-900">
              ₹{finalPrice}
            </span>
            {appliedDiscount > 0 && (
              <span className="text-xl text-slate-400 line-through">₹{basePrice}</span>
            )}
            <span className="text-slate-500">{t("home.perYear")}</span>
          </div>
          <p className="text-xs text-slate-500 mb-6">
            Just ₹1.23/day • Inclusive of all taxes
          </p>

          <form onSubmit={handleApplyCoupon} className="mb-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Have a coupon? (Try SSC50)"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <Button type="submit" variant="outline" size="sm" className="h-10">
                Apply
              </Button>
            </div>
            {couponMsg && (
              <p
                className={`mt-1.5 text-xs font-medium ${
                  appliedDiscount > 0 ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {couponMsg}
              </p>
            )}
          </form>

          <Button
            variant="primary"
            size="lg"
            className="w-full mb-3"
            isLoading={paying}
            onClick={handleCheckout}
          >
            Pay ₹{finalPrice} via Razorpay (UPI / Card)
          </Button>

          {payError && (
            <p className="mb-3 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800 text-center">
              {payError}
            </p>
          )}

          <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            <span>100% Secure Payment via Razorpay • Instant Activation</span>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
              Everything Included in Yearly Pass
            </h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {[
                "All YouTube Class Quizzes & Explanations",
                "5-Box Leitner Flashcards (EN & HI)",
                "Protected PDF Class Notes (Watermarked)",
                "Daily 10-Question Current Affairs + Streak",
                "Full-Length SSC CGL/CHSL & Railway NTPC Mock Tests",
                "Weak Topic Mistake Diagnostics & targeted practice",
                "Downloadable & verifiable PDF Certificates",
                "Use on up to 2 devices (Phone + Laptop)",
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 bg-indigo-50/60 border-indigo-100">
            <h3 className="font-semibold text-indigo-950 text-sm mb-1">
              Have a Referral Code?
            </h3>
            <p className="text-xs text-indigo-800/80">
              Sign up using a friend&apos;s referral link and both of you earn bonus days or rewards upon upgrading!
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
