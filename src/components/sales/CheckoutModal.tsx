"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ShieldCheck,
  Tag,
  ExternalLink,
  Smartphone,
  Lock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import { captureAndGetUtm, trackMetaEvent } from "@/lib/meta";
import { Button } from "@/components/ui/Button";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  priceInr: number;
  originalPriceInr: number;
  courseId?: string;
  courseTitle?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutModal({
  open,
  onClose,
  priceInr,
  originalPriceInr,
  courseId,
  courseTitle,
}: CheckoutModalProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [coupon, setCoupon] = useState("");
  const [discountInr, setDiscountInr] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (typeof navigator !== "undefined") {
        const ua = navigator.userAgent || "";
        if (/FBAN|FBAV|Instagram/i.test(ua)) {
          setIsInAppBrowser(true);
        }
      }
      if (user?.name) {
        setName((prev) => prev || user.name);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [user]);

  if (!open) return null;

  const finalPrice = Math.max(1, priceInr - discountInr);
  const userEmail = user?.email || "";

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, basePricePaise: priceInr * 100 }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setDiscountInr(data.discountInr);
        setCouponMsg(`Applied ${data.code}: ₹${data.discountInr} off`);
      } else {
        setDiscountInr(0);
        setCouponMsg(data.error || "Invalid coupon code");
      }
    } catch {
      setCouponMsg("Could not validate coupon");
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user || !userEmail) {
      router.push("/login?next=%2Fdashboard%3Fbuy%3D1");
      return;
    }

    if (!name.trim() || phone.trim().length < 10) {
      setError("Please enter your full name and a valid 10-digit WhatsApp/mobile number.");
      return;
    }

    setLoading(true);
    const utm = captureAndGetUtm();

    try {
      await trackMetaEvent({
        eventName: "InitiateCheckout",
        email: userEmail,
        phone,
        valueInr: finalPrice,
      });

      // 1. Create real authenticated Razorpay Order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          couponCode: discountInr > 0 ? coupon.trim().toUpperCase() : undefined,
          guest: { name: name.trim(), phone: phone.trim(), email: userEmail },
          utm,
        }),
      });

      const orderData = await orderRes.json();

      if (orderRes.status === 401) {
        setLoading(false);
        onClose();
        router.push("/login?next=%2Fdashboard%3Fbuy%3D1");
        return;
      }

      if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
        setError(
          orderData.error ||
            "Payment gateway is unavailable right now. Please try again in a moment."
        );
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        setError("Razorpay checkout failed to load. Please refresh or open in Chrome.");
        setLoading(false);
        return;
      }

      const chargedInr = Math.max(
        1,
        Math.round(Number(orderData.amount || finalPrice * 100) / 100)
      );
      let paymentSucceeded = false;
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: brandConfig.name,
        description: courseTitle || brandConfig.course.titleEn,
        order_id: orderData.orderId,
        prefill: {
          name: name.trim(),
          email: userEmail,
          contact: phone.trim(),
        },
        theme: {
          color: "#A54B22",
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature?: string;
        }) => {
          paymentSucceeded = true;
          // Instant server-side signature verification so access unlocks immediately
          // without waiting for Razorpay webhook delivery
          if (response.razorpay_signature) {
            await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                courseId,
                couponCode: discountInr > 0 ? coupon.trim().toUpperCase() : undefined,
              }),
            }).catch(() => {});
          }
          await trackMetaEvent({
            eventName: "Purchase",
            email: userEmail,
            phone,
            valueInr: chargedInr,
            eventId: response.razorpay_payment_id,
          });
          onClose();
          router.push(
            `/checkout/success?payment_id=${encodeURIComponent(
              response.razorpay_payment_id
            )}&email=${encodeURIComponent(userEmail)}&amount=${chargedInr}`
          );
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            // Only record as an Interested Lead if the student abandoned checkout without paying
            if (!paymentSucceeded) {
              fetch("/api/leads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: name.trim(),
                  phone: phone.trim(),
                  email: userEmail,
                  utm,
                }),
              }).catch(() => {});
              trackMetaEvent({
                eventName: "Lead",
                email: userEmail,
                phone,
                valueInr: chargedInr,
              }).catch(() => {});
            }
          },
        },
      });

      rzp.open();
    } catch {
      setError("Network error while starting payment. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#142620] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#181A1F] via-[#1E2942] to-[#8C3E1B] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#E6A63A] font-bold">
              {brandConfig.name} • Secure Razorpay Checkout
            </p>
            <h2 id="checkout-modal-title" className="font-serif text-xl font-bold mt-0.5">
              {courseTitle || brandConfig.course.titleEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Price Summary */}
          <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/[0.05] border border-black/[0.05] dark:border-white/[0.08] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                1-Year Full Access + Slide E-Book
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-bold text-[#181A1F] dark:text-white">
                  ₹{finalPrice}
                </span>
                {originalPriceInr > finalPrice && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{originalPriceInr}
                  </span>
                )}
              </div>
            </div>
            <span className="rounded-full bg-[#E6A63A] text-[#181A1F] px-3 py-1 text-[11px] font-bold">
              GST Included
            </span>
          </div>

          {/* Auth Gate: Require Login Before Payment */}
          {authLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Checking your account session...
            </div>
          ) : !user ? (
            <div className="space-y-4 text-center py-2">
              <div className="h-12 w-12 rounded-2xl bg-[#A54B22]/12 text-[#A54B22] flex items-center justify-center mx-auto">
                <Lock className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#181A1F] dark:text-white">
                  Sign In Required to Enroll
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Please sign in first so your course access, 3D progress dashboard, and GST invoice are permanently linked to your account.
                </p>
              </div>

              <Link
                href="/login?next=%2Fdashboard%3Fbuy%3D1"
                onClick={onClose}
                className="block"
              >
                <Button variant="primary" size="lg" className="w-full">
                  Sign In / Create Account to Pay <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <p className="text-[11px] text-slate-400">
                Takes 10 seconds with Google or Email Magic Link — you&apos;ll return straight to Razorpay checkout.
              </p>
            </div>
          ) : (
            <>
              {/* Logged-in Account Badge */}
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 flex items-center gap-2.5 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                    Signed in as {userEmail}
                  </p>
                  <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                    Course unlocks instantly on this account after payment
                  </p>
                </div>
              </div>

              {isInAppBrowser && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <Smartphone className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Tip for Instagram / Facebook App:</p>
                    <p className="mt-0.5">
                      If UPI apps don&apos;t open automatically, tap the top-right menu and choose{" "}
                      <strong>Open in Chrome / Safari</strong>.
                    </p>
                    <a
                      href={typeof window !== "undefined" ? window.location.href : "https://instantka.com"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold underline mt-1"
                    >
                      Open in External Browser <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    placeholder="Coupon code (optional)"
                    className="w-full h-10 pl-8 pr-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-xs font-mono uppercase focus:outline-none focus:border-blue-500"
                  />
                </div>
                <Button type="submit" variant="outline" size="sm">
                  Apply
                </Button>
              </form>
              {couponMsg && (
                <p className="text-xs font-semibold text-[#A54B22] -mt-3">{couponMsg}</p>
              )}

              {/* Authenticated Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    WhatsApp / Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {error && (
                  <p className="rounded-xl bg-red-500/10 border border-red-500/25 p-3 text-xs font-semibold text-red-700 dark:text-red-300">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={loading}
                >
                  Pay ₹{finalPrice} via Razorpay <ArrowRight className="h-4 w-4" />
                </Button>

                <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  100% Secure UPI, Cards &amp; NetBanking powered by Razorpay
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
