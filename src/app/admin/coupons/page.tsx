"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Tag,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Power,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface CouponRow {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  max_uses: number | null;
  used_count: number;
  expires_at?: string | null;
  active: boolean;
}

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminCouponsPage() {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [priceInr, setPriceInr] = useState("499");
  const [originalPriceInr, setOriginalPriceInr] = useState("999");
  const [countdownEndAt, setCountdownEndAt] = useState("");
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loadedAt, setLoadedAt] = useState<number>(0);

  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savingPrice, setSavingPrice] = useState(false);

  // Simple create coupon form (always visible)
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percent">("flat");
  const [discountValue, setDiscountValue] = useState("50");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);

  // Inline action states (no clunky browser confirm popups)
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadData = () => {
    setLoading(true);
    fetch("/api/admin/coupons")
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) {
          showNotice("err", d.error || "Could not load your coupons.");
          return;
        }
        setConfigured(d.configured !== false);
        setCoupons(d.coupons || []);
        setLoadedAt(Date.now());
        if (typeof d.coursePriceInr === "number") {
          setPriceInr(String(d.coursePriceInr));
        }
        if (typeof d.courseOriginalPriceInr === "number") {
          setOriginalPriceInr(String(d.courseOriginalPriceInr));
        }
        setCountdownEndAt(toDatetimeLocal(d.countdownEndAt));
      })
      .catch(() => showNotice("err", "Network error while loading coupons."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadData);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(priceInr);
    const mrpNum = Number(originalPriceInr);
    if (!Number.isFinite(num) || num < 1) {
      showNotice("err", "Please enter a selling price of at least ₹1.");
      return;
    }
    const validMrp = Number.isFinite(mrpNum) && mrpNum >= num ? Math.round(mrpNum) : Math.round(num);
    setSavingPrice(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceInr: Math.round(num),
          originalPriceInr: validMrp,
          countdownEndAt: countdownEndAt.trim() ? new Date(countdownEndAt).toISOString() : null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setOriginalPriceInr(String(validMrp));
        showNotice(
          "ok",
          `Saved! Selling price is ₹${Math.round(num)} (MRP ₹${validMrp})${countdownEndAt.trim() ? " with offer countdown active." : " (countdown hidden)."
          }`
        );
      } else {
        showNotice("err", d.error || "Could not update the course price.");
      }
    } catch {
      showNotice("err", "Network error while saving price.");
    } finally {
      setSavingPrice(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.replace(/\s+/g, "").toUpperCase();
    const val = Math.round(Number(discountValue));
    if (cleanCode.length < 2) {
      showNotice("err", "Please type a code name (at least 2 letters/numbers, like SAVE50).");
      return;
    }
    if (!Number.isFinite(val) || val < 1) {
      showNotice("err", "Please enter a discount amount greater than 0.");
      return;
    }
    if (discountType === "percent" && val > 99) {
      showNotice("err", "Percent discount must be between 1% and 99%.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanCode,
          discount_type: discountType,
          discount_value: val,
          max_uses: maxUses.trim() ? Math.max(1, Math.round(Number(maxUses))) : null,
          expires_at: expiresAt.trim() ? new Date(expiresAt).toISOString() : null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.coupon) {
        setCoupons((prev) => [d.coupon, ...prev]);
        setCode("");
        setMaxUses("");
        setExpiresAt("");
        showNotice("ok", `Coupon "${d.coupon.code}" is ready! Students can use it right now.`);
      } else {
        showNotice("err", d.error || "Could not create coupon code.");
      }
    } catch {
      showNotice("err", "Network error while creating coupon.");
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (coupon: CouponRow) => {
    const nextActive = !coupon.active;
    setTogglingId(coupon.id);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponId: coupon.id, active: nextActive }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? { ...c, active: nextActive } : c))
        );
        showNotice(
          "ok",
          nextActive
            ? `Coupon "${coupon.code}" is now turned ON.`
            : `Coupon "${coupon.code}" is now turned OFF.`
        );
      } else {
        showNotice("err", d.error || "Could not update coupon.");
      }
    } catch {
      showNotice("err", "Network error while updating coupon.");
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async (coupon: CouponRow) => {
    setDeletingId(coupon.id);
    try {
      const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(coupon.id)}`, {
        method: "DELETE",
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
        setConfirmDeleteId(null);
        showNotice("ok", `Coupon "${coupon.code}" has been deleted.`);
      } else {
        showNotice("err", d.error || "Could not delete coupon.");
      }
    } catch {
      showNotice("err", "Network error while deleting coupon.");
    } finally {
      setDeletingId(null);
    }
  };

  // Live plain-English preview of final student price
  const currentPriceNum = Math.max(1, Number(priceInr) || 499);
  const previewDiscountVal = Math.max(0, Number(discountValue) || 0);
  const previewDiscountInr =
    discountType === "percent"
      ? Math.floor((currentPriceNum * Math.min(99, previewDiscountVal)) / 100)
      : previewDiscountVal;
  const previewFinalInr = Math.max(1, currentPriceNum - previewDiscountInr);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14382C] dark:text-white">
          Course Price &amp; Discount Codes
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Change your course price or create simple coupon codes for students.
        </p>
      </div>

      {notice && (
        <div
          className={`rounded-2xl border p-4 text-sm font-semibold flex items-center gap-2.5 ${notice.type === "ok"
            ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200"
            : "bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-200"
            }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {!configured && (
        <Card className="p-4 border-amber-300 bg-amber-50 text-xs text-amber-900">
          Database is not connected yet. Connect Supabase in <code>.env.local</code> to save coupons.
        </Card>
      )}

      {/* 1. SIMPLE COURSE PRICE BOX */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#14382C] dark:text-white">
            1. Course Price
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            This is the price students see on your website and pay during checkout.
          </p>
        </div>

        <form
          onSubmit={handleSavePrice}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Selling Price (₹)
            </label>
            <input
              type="number"
              min={1}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              className="h-11 w-full px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-base font-bold text-[#14382C] dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Crossed-Out MRP (₹)
            </label>
            <input
              type="number"
              min={1}
              value={originalPriceInr}
              onChange={(e) => setOriginalPriceInr(e.target.value)}
              className="h-11 w-full px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-base font-bold text-slate-500 dark:text-slate-300"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Offer Timer Ends (Optional)
              </label>
              {countdownEndAt && (
                <button
                  type="button"
                  onClick={() => setCountdownEndAt("")}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              type="datetime-local"
              value={countdownEndAt}
              onChange={(e) => setCountdownEndAt(e.target.value)}
              className="h-11 w-full px-3 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-xs font-semibold text-[#14382C] dark:text-white"
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={savingPrice} className="h-11">
            <Save className="h-4 w-4" /> Save Pricing
          </Button>
        </form>
      </Card>

      {/* 2. SIMPLE CREATE NEW COUPON BOX (ALWAYS VISIBLE) */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#14382C] dark:text-white">
              2. Make a New Discount Code
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pick a quick offer or type your own code name below.
            </p>
          </div>

          {/* 1-Click Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "₹50 Off", type: "flat" as const, val: "50", sample: "SAVE50" },
              { label: "₹100 Off", type: "flat" as const, val: "100", sample: "SAVE100" },
              { label: "20% Off", type: "percent" as const, val: "20", sample: "OFF20" },
              { label: "50% Off", type: "percent" as const, val: "50", sample: "HALF50" },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setDiscountType(preset.type);
                  setDiscountValue(preset.val);
                  if (!code.trim()) setCode(preset.sample);
                }}
                className="rounded-full bg-[#F6F0E3] dark:bg-white/10 hover:bg-[#14382C] hover:text-white px-3 py-1 text-xs font-bold text-[#14382C] dark:text-slate-200 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCreateCoupon} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Code Name */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Code Name
              </label>
              <input
                type="text"
                required
                placeholder="Example: SAVE50"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\s+/g, "").toUpperCase())}
                className="w-full h-11 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-sm font-mono font-bold text-[#14382C] dark:text-white uppercase"
              />
              <p className="text-[11px] text-slate-400 mt-1">No spaces (letters &amp; numbers)</p>
            </div>

            {/* Discount Type Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Discount Type
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F6F0E3] dark:bg-white/10 h-11">
                <button
                  type="button"
                  onClick={() => setDiscountType("flat")}
                  className={`rounded-lg text-xs font-bold transition-all cursor-pointer ${discountType === "flat"
                    ? "bg-[#14382C] dark:bg-[#A54B22] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300"
                    }`}
                >
                  ₹ Rupees
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType("percent")}
                  className={`rounded-lg text-xs font-bold transition-all cursor-pointer ${discountType === "percent"
                    ? "bg-[#14382C] dark:bg-[#A54B22] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300"
                    }`}
                >
                  % Percent
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {discountType === "flat" ? "Fixed rupees off" : "Percentage off"}
              </p>
            </div>

            {/* Discount Amount */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                {discountType === "flat" ? "Rupees Off (₹)" : "Percent Off (%)"}
              </label>
              <input
                type="number"
                min={1}
                max={discountType === "percent" ? 99 : undefined}
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-sm font-bold text-[#14382C] dark:text-white"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                {discountType === "flat" ? "Example: 50 means ₹50 off" : "Example: 20 means 20% off"}
              </p>
            </div>

            {/* Usage Limit */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                How Many Students?
              </label>
              <input
                type="number"
                min={1}
                placeholder="Unlimited"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-sm text-[#14382C] dark:text-white"
              />
              <p className="text-[11px] text-slate-400 mt-1">Leave empty for unlimited</p>
            </div>

            {/* Expiry Date (Optional) */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Valid Until (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1C17] text-xs font-semibold text-[#14382C] dark:text-white"
              />
              <p className="text-[11px] text-slate-400 mt-1">Leave empty for no expiry</p>
            </div>
          </div>

          {/* Live Plain-English Price Preview + Submit */}
          <div className="rounded-2xl bg-[#ECE4D0] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Preview: With code{" "}
              <strong className="font-mono text-[#14382C] dark:text-white">
                {code || "YOURCODE"}
              </strong>
              , students pay{" "}
              <strong className="text-emerald-600 dark:text-emerald-400 text-base">
                ₹{previewFinalInr}
              </strong>{" "}
              instead of ₹{currentPriceNum}.
            </p>

            <Button type="submit" variant="primary" size="md" isLoading={creating}>
              <Plus className="h-4 w-4" /> Create Coupon Code
            </Button>
          </div>
        </form>
      </Card>

      {/* 3. YOUR SAVED COUPONS LIST */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#14382C] dark:text-white">
              3. Your Coupon Codes ({coupons.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Copy a code to share with students, turn it off anytime, or delete it permanently.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadData}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400 py-6 text-center">Loading your coupon codes...</p>
        ) : coupons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 dark:border-white/15 p-8 text-center space-y-2">
            <Tag className="h-7 w-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-[#14382C] dark:text-white">
              No coupon codes yet
            </p>
            <p className="text-xs text-slate-500">
              Use the simple form above to create your first discount code.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => {
              const isConfirming = confirmDeleteId === c.id;
              return (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.07] dark:border-white/10 bg-[#F6F0E3] dark:bg-white/[0.03] p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${c.active
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-slate-200 dark:bg-white/10 text-slate-500"
                        }`}
                    >
                      <Tag className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-mono font-bold text-base text-[#14382C] dark:text-white">
                          {c.code}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${loadedAt > 0 && c.expires_at && new Date(c.expires_at).getTime() < loadedAt
                            ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : c.active
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                            }`}
                        >
                          {loadedAt > 0 && c.expires_at && new Date(c.expires_at).getTime() < loadedAt
                            ? "Expired"
                            : c.active
                              ? "Working"
                              : "Turned Off"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <strong>
                          {c.discount_type === "flat"
                            ? `₹${c.discount_value} off`
                            : `${c.discount_value}% off`}
                        </strong>{" "}
                        • Used {c.used_count || 0} {c.max_uses ? `of ${c.max_uses} times` : "times (Unlimited)"}
                        {c.expires_at
                          ? ` • Expires ${new Date(c.expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {/* Simple Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code).catch(() => { });
                        setCopiedId(c.id);
                        setTimeout(() => setCopiedId(null), 1600);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 px-3 py-1.5 text-xs font-bold text-[#14382C] dark:text-white hover:border-[#A54B22] cursor-pointer transition-colors"
                    >
                      {copiedId === c.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={togglingId === c.id}
                      onClick={() => toggleActive(c)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 px-3 py-1.5 text-xs font-bold text-[#14382C] dark:text-white hover:border-[#A54B22] cursor-pointer transition-colors disabled:opacity-50"
                    >
                      <Power className="h-3.5 w-3.5" />
                      {c.active ? "Turn Off" : "Turn On"}
                    </button>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 p-1">
                        <button
                          type="button"
                          disabled={deletingId === c.id}
                          onClick={() => confirmDelete(c)}
                          className="rounded-lg bg-rose-600 text-white px-2.5 py-1 text-xs font-bold hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === c.id ? "Deleting..." : "Yes, Delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
