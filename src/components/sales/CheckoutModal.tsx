"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, ShieldCheck, Tag, ExternalLink, Smartphone } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { captureAndGetUtm, trackMetaEvent } from "@/lib/meta";
import { Button } from "@/components/ui/Button";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  priceInr: number;
  originalPriceInr: number;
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
}: CheckoutModalProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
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
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!open) return null;

  const finalPrice = Math.max(1, priceInr - discountInr);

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

  const handleGuestCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || phone.trim().length < 10 || !email.includes("@")) {
      setError("Please enter your full name, valid 10-digit phone, and email.");
      return;
    }

    setLoading(true);
    const utm = captureAndGetUtm();

    try {
      // 1. Capture Lead before payment
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, utm }),
      }).catch(() => {});

      await trackMetaEvent({
        eventName: "Lead",
        email,
        phone,
        valueInr: finalPrice,
      });

      await trackMetaEvent({
        eventName: "InitiateCheckout",
        email,
        phone,
        valueInr: finalPrice,
      });

      // 2. Create Razorpay Order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: discountInr > 0 ? coupon.trim().toUpperCase() : undefined,
          guest: { name, phone, email },
          utm,
        }),
      });

      const orderData = await orderRes.json();

      // Demo mode fallback if Razorpay keys aren't configured yet
      if (!orderRes.ok && orderRes.status === 503) {
        onClose();
        router.push(
          `/checkout/success?demo=1&email=${encodeURIComponent(email)}&amount=${finalPrice}`
        );
        return;
      }

      if (!orderRes.ok) {
        setError(orderData.error || "Unable to start payment.");
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        setError("Razorpay failed to load. Try opening in Chrome.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: "INR",
        name: brandConfig.name,
        description: brandConfig.course.titleEn,
        order_id: orderData.orderId,
        prefill: { name, email, contact: phone },
        theme: { color: brandConfig.colors.forest },
        handler: () => {
          onClose();
          router.push(
            `/checkout/success?order_id=${orderData.orderId}&email=${encodeURIComponent(email)}&amount=${finalPrice}`
          );
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch {
      setError("Checkout error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-forest/70 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-cream-2 border-2 border-forest p-6 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-terracotta font-bold">
              Instant Course Access
            </p>
            <h2 className="font-serif text-2xl text-forest">
              {brandConfig.course.titleEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 rounded-full hover:bg-sand text-forest cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isInAppBrowser && (
          <div className="rounded-xl bg-gold/20 border border-gold p-3 text-xs text-forest flex items-start gap-2">
            <Smartphone className="h-4 w-4 text-terracotta shrink-0 mt-0.5" />
            <div>
              <strong>Instagram / Facebook Browser Detected:</strong> If UPI app switching does not open automatically, tap the <strong>⋮ menu</strong> and select <strong>Open in Chrome</strong>.
            </div>
          </div>
        )}

        <div className="flex items-baseline justify-between rounded-2xl bg-sand/70 px-4 py-3">
          <span className="text-sm font-semibold text-forest">Total Payable</span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl text-forest">₹{finalPrice}</span>
            <span className="text-xs text-muted line-through">₹{originalPriceInr}</span>
          </div>
        </div>

        <form onSubmit={handleGuestCheckout} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Menon"
              className="w-full h-11 px-3.5 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">
              WhatsApp / Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full h-11 px-3.5 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">
              Email (for login &amp; receipt)
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
            />
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code (try SSC50)"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-forest/20 bg-cream text-xs text-ink"
              />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleApplyCoupon}>
              Apply
            </Button>
          </div>
          {couponMsg && (
            <p className="text-xs font-semibold text-peacock">{couponMsg}</p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
            Pay ₹{finalPrice} via UPI / Card
          </Button>
        </form>

        <div className="flex items-center justify-center gap-2 text-[11px] text-muted">
          <ShieldCheck className="h-4 w-4 text-peacock" />
          <span>Secured by Razorpay • Instant Account &amp; Access</span>
        </div>

        <a
          href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
            `Hi, I need help enrolling in ${brandConfig.course.titleEn}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-peacock hover:underline"
        >
          Need help paying? Chat on WhatsApp <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
