"use client";

import React, { useEffect, useState } from "react";
import { Check, Lock, X } from "lucide-react";
import { microgkConfig } from "@/config/microgk";
import { getOrCreateGuestState } from "@/lib/microgk-guest";
import { getStoredMicroGkUtms, trackMicroGkEvent } from "@/lib/microgk-tracking";

interface MicroGkCheckoutSheetProps {
  open: boolean;
  onClose: () => void;
  hasTop500Questions?: boolean;
  priceInr?: number;
  onUnlocked?: () => void;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function readUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const val = params.get(key);
    if (val) out[key] = val;
  }
  return out;
}

export function MicroGkCheckoutSheet({
  open,
  onClose,
  hasTop500Questions = false,
  priceInr,
  onUnlocked,
}: MicroGkCheckoutSheetProps) {
  const [mode, setMode] = useState<"pay" | "restore">("pay");
  const [includeTop500, setIncludeTop500] = useState(false);
  const [livePriceInr, setLivePriceInr] = useState<number>(
    priceInr ?? microgkConfig.pricing.fullAccessInr
  );
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: "info" | "error" | "success"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (typeof priceInr === "number" && priceInr >= 1) {
      setLivePriceInr(priceInr);
      return;
    }
    if (!open) return;
    fetch("/api/course/catalog", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.course?.priceInr === "number" && d.course.priceInr >= 1) {
          setLivePriceInr(d.course.priceInr);
        }
      })
      .catch(() => {});
  }, [open, priceInr]);

  const showAddon = microgkConfig.pricing.top500AddonAvailable || hasTop500Questions;
  const totalInr =
    livePriceInr +
    (showAddon && includeTop500 ? microgkConfig.pricing.top500AddonInr : 0);

  useEffect(() => {
    if (open) {
      trackMicroGkEvent({
        eventName: "InitiateCheckout",
        valueInr: totalInr,
        dedupKey: `ic_${totalInr}`,
      });
    }
  }, [open, totalInr]);

  if (!open) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setStatusMsg({ tone: "error", text: "Please enter a valid 10-digit mobile number." });
      return;
    }

    setSubmitting(true);
    setStatusMsg(null);

    try {
      const guest = getOrCreateGuestState();
      const orderRes = await fetch("/api/microgk/checkout/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: digits,
          anonId: guest.anonId,
          includeTop500: showAddon && includeTop500,
          utm: { ...getStoredMicroGkUtms(), ...readUtmParams() },
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setStatusMsg({ tone: "error", text: orderData.error || "Could not start payment." });
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setStatusMsg({
          tone: "error",
          text: "Could not load UPI checkout. Please check your internet connection and retry.",
        });
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || "INR",
        name: microgkConfig.brandName,
        description: `Full Access (${microgkConfig.pricing.fullAccessDurationLabel})`,
        order_id: orderData.orderId,
        prefill: { contact: orderData.phone },
        theme: { color: microgkConfig.colors.deepGreen },
        // Prioritize UPI first for Kerala mobile users
        config: {
          display: {
            blocks: {
              upi: { name: "Pay via UPI", instruments: [{ method: "upi" }] },
            },
            sequence: ["block.upi"],
            preferences: { show_default_blocks: true },
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStatusMsg({ tone: "info", text: "Confirming your payment…" });
          const verifyRes = await fetch("/api/microgk/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              phone: orderData.phone,
              anonId: guest.anonId,
              includesTop500Addon: orderData.includesTop500Addon,
            }),
          });
          if (verifyRes.ok) {
            trackMicroGkEvent({
              eventName: "Purchase",
              eventId: `purchase_${response.razorpay_order_id}`,
              valueInr: orderData.amountInr || totalInr,
              dedupKey: `purchase_${response.razorpay_order_id}`,
            });
            setStatusMsg({ tone: "success", text: "Unlocked! Full access is now active." });
            onUnlocked?.();
            setTimeout(() => onClose(), 800);
          } else {
            setStatusMsg({
              tone: "info",
              text: "Payment is pending confirmation. If money was deducted, tap 'Already paid?' in a minute.",
            });
          }
          setSubmitting(false);
        },
        modal: {
          ondismiss: () => {
            setStatusMsg({
              tone: "info",
              text: "Payment cancelled. No money was charged — you can try again anytime.",
            });
            setSubmitting(false);
          },
        },
      });

      rzp.open();
    } catch {
      setStatusMsg({ tone: "error", text: "Payment failed to start. Please try again." });
      setSubmitting(false);
    }
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setStatusMsg({ tone: "error", text: "Please enter the 10-digit mobile number used at checkout." });
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/microgk/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ tone: "error", text: data.error || "No active purchase found." });
      } else {
        setStatusMsg({ tone: "success", text: "Purchase restored! Full access unlocked." });
        onUnlocked?.();
        setTimeout(() => onClose(), 700);
      }
    } catch {
      setStatusMsg({ tone: "error", text: "Could not restore access right now." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Unlock full access"
    >
      <div
        className="w-full max-w-[440px] rounded-t-[28px] sm:rounded-[28px] bg-[#F6F0E3] text-[#14382C] shadow-2xl border border-[#14382C]/10 p-6 space-y-5"
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A54B22]">
              {microgkConfig.brandName} · {mode === "pay" ? "Full Access" : "Restore Purchase"}
            </p>
            <h2
              className="text-2xl font-bold text-[#14382C] mt-1"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              {mode === "pay" ? "Unlock all topics" : "Restore your access"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="h-12 w-12 -mr-2 -mt-2 rounded-full flex items-center justify-center text-[#14382C]/70 hover:bg-[#ECE4D0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "pay" ? (
          <>
            <div className="rounded-2xl bg-[#ECE4D0] p-4 flex items-center justify-between gap-3 border border-[#14382C]/10">
              <div className="flex items-center gap-3">
                <span className="h-7 w-7 rounded-full bg-[#14382C] text-[#F6F0E3] flex items-center justify-center shrink-0">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-base font-semibold text-[#14382C]">
                    Full Access ({microgkConfig.pricing.fullAccessDurationLabel})
                  </p>
                  <p className="text-sm text-[#14382C]/75">
                    All published modules + recall checks + revision
                  </p>
                </div>
              </div>
              <span className="text-lg font-bold text-[#14382C] shrink-0">
                ₹{livePriceInr}
              </span>
            </div>

            {showAddon && (
              <label className="rounded-2xl bg-white/70 p-4 flex items-center justify-between gap-3 border border-[#14382C]/15 cursor-pointer min-h-[56px]">
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeTop500}
                    onChange={(e) => setIncludeTop500(e.target.checked)}
                    className="h-5 w-5 accent-[#14382C] rounded cursor-pointer"
                  />
                  <span className="text-base font-medium text-[#14382C]">
                    {microgkConfig.pricing.top500AddonLabel}
                  </span>
                </span>
                <span className="text-base font-bold text-[#A54B22] shrink-0">
                  +₹{microgkConfig.pricing.top500AddonInr}
                </span>
              </label>
            )}

            <form onSubmit={handlePay} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="mgk-phone" className="block text-sm font-semibold text-[#14382C]">
                  Mobile number (used as your account)
                </label>
                <input
                  id="mgk-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setStatusMsg(null);
                  }}
                  className="w-full h-12 rounded-xl bg-white border border-[#14382C]/20 px-4 text-base text-[#14382C] placeholder:text-[#14382C]/45 focus:outline-none focus:border-[#14382C]"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#14382C]/10">
                <span className="text-base font-medium text-[#14382C]/80">Total</span>
                <span className="text-2xl font-bold text-[#14382C]">₹{totalInr}</span>
              </div>

              {statusMsg && (
                <p
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    statusMsg.tone === "success"
                      ? "bg-[#A9C4AA]/40 text-[#14382C]"
                      : "bg-[#F5DDD1] text-[#A54B22]"
                  }`}
                >
                  {statusMsg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] disabled:opacity-60 text-[#F6F0E3] text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="h-4 w-4 text-[#E6A63A]" />
                {submitting ? "Opening UPI…" : `Pay ₹${totalInr} with UPI`}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode("restore");
                setStatusMsg(null);
              }}
              className="w-full text-center text-sm font-medium text-[#14382C]/75 underline underline-offset-4 cursor-pointer"
            >
              Already paid on another phone? Restore access
            </button>
          </>
        ) : (
          <form onSubmit={handleRestore} className="space-y-4">
            <p className="text-sm text-[#14382C]/75">
              Enter the 10-digit mobile number you used during checkout. No OTP needed.
            </p>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setStatusMsg(null);
              }}
              className="w-full h-12 rounded-xl bg-white border border-[#14382C]/20 px-4 text-base text-[#14382C] placeholder:text-[#14382C]/45 focus:outline-none focus:border-[#14382C]"
            />
            {statusMsg && (
              <p
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  statusMsg.tone === "success"
                    ? "bg-[#A9C4AA]/40 text-[#14382C]"
                    : "bg-[#F5DDD1] text-[#A54B22]"
                }`}
              >
                {statusMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold cursor-pointer"
            >
              {submitting ? "Checking…" : "Restore Full Access"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("pay");
                setStatusMsg(null);
              }}
              className="w-full text-center text-sm font-medium text-[#14382C]/75 underline underline-offset-4 cursor-pointer"
            >
              Back to checkout
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
