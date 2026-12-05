"use client";

import React, { useEffect, useState } from "react";
import { Plus, Tag, Trash2, Save, CheckCircle2, Power } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface CouponRow {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  max_uses: number | null;
  used_count: number;
  active: boolean;
  created_at: string;
}

export default function AdminCouponsPage() {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [priceInr, setPriceInr] = useState("499");
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [toast, setToast] = useState("");
  const [savingPrice, setSavingPrice] = useState(false);

  // Create coupon form
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percent">("flat");
  const [discountValue, setDiscountValue] = useState("50");
  const [maxUses, setMaxUses] = useState("100");
  const [creating, setCreating] = useState(false);

  const loadData = () => {
    setLoading(true);
    fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setCoupons(d.coupons || []);
        if (typeof d.coursePriceInr === "number") {
          setPriceInr(String(d.coursePriceInr));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadData);
    return () => cancelAnimationFrame(raf);
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrice(true);
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceInr: Number(priceInr) }),
    });
    setSavingPrice(false);
    flash(res.ok ? `Course selling price updated to ₹${priceInr}!` : "Failed to update price.");
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setCreating(true);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: code.trim().toUpperCase(),
        discount_type: discountType,
        discount_value: Number(discountValue),
        max_uses: maxUses ? Number(maxUses) : null,
      }),
    });
    const d = await res.json();
    setCreating(false);
    if (res.ok && d.coupon) {
      setCoupons((prev) => [d.coupon, ...prev]);
      setCode("");
      setShowForm(false);
      flash(`Coupon ${d.coupon.code} created!`);
    } else {
      flash(d.error || "Could not create coupon.");
    }
  };

  const toggleActive = async (coupon: CouponRow) => {
    const nextActive = !coupon.active;
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponId: coupon.id, active: nextActive }),
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, active: nextActive } : c))
      );
      flash(`Coupon ${coupon.code} ${nextActive ? "enabled" : "disabled"}.`);
    }
  };

  const deleteCoupon = async (coupon: CouponRow) => {
    if (!window.confirm(`Delete coupon ${coupon.code} permanently?`)) return;
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(coupon.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
      flash(`Coupon ${coupon.code} deleted.`);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Coupons &amp; Course Pricing
        </h1>
        <p className="text-sm text-muted">
          Manage live course selling price and discount coupon codes stored in Supabase.
        </p>
      </div>

      {toast && (
        <Card className="p-3.5 bg-emerald-500/10 border-emerald-500/30 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {toast}
        </Card>
      )}

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to manage live coupons.
        </Card>
      )}

      {/* Course Price Quick Editor */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-forest">Live Course Selling Price</h2>
          <p className="text-xs text-muted">
            Updates the active selling price across the Home Page and Razorpay Checkout.
          </p>
        </div>
        <form onSubmit={handleSavePrice} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              Price in INR (₹)
            </label>
            <input
              type="number"
              min={1}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              className="h-10 w-44 px-3 rounded-xl border border-forest/20 bg-cream text-sm font-bold text-forest"
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={savingPrice}>
            <Save className="h-4 w-4" /> Save Live Price
          </Button>
        </form>
      </Card>

      {/* Coupons Manager */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg font-bold text-forest">Discount Coupons</h2>
            <p className="text-xs text-muted">{coupons.length} coupon codes in database</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> {showForm ? "Close Form" : "New Coupon"}
          </Button>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreateCoupon}
            className="rounded-2xl border border-forest/20 bg-cream p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold text-muted mb-1">Code</label>
              <input
                type="text"
                required
                placeholder="NEWYEAR50"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full h-9 px-3 rounded-lg border border-forest/20 bg-cream-2 text-xs font-mono font-bold text-forest uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted mb-1">Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as "flat" | "percent")}
                className="w-full h-9 px-2.5 rounded-lg border border-forest/20 bg-cream-2 text-xs font-semibold text-forest"
              >
                <option value="flat">Flat (₹ off)</option>
                <option value="percent">Percent (% off)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted mb-1">Value</label>
              <input
                type="number"
                min={1}
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-forest/20 bg-cream-2 text-xs font-bold text-forest"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted mb-1">Max Uses</label>
              <input
                type="number"
                min={1}
                placeholder="Unlimited"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-forest/20 bg-cream-2 text-xs text-forest"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" isLoading={creating}>
              Create Code
            </Button>
          </form>
        )}

        {loading ? (
          <p className="text-sm text-muted py-4 text-center">Loading coupons from Supabase...</p>
        ) : coupons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-forest/20 p-8 text-center space-y-2">
            <Tag className="h-7 w-7 text-muted mx-auto" />
            <p className="text-sm font-semibold text-forest">No coupons created yet</p>
            <p className="text-xs text-muted">Click &quot;New Coupon&quot; above to add a launch or festival discount code.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/15 bg-cream p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
                    <Tag className="h-5 w-5 text-terracotta" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-bold text-sm text-forest">{c.code}</p>
                      <Badge variant={c.active ? "success" : "default"}>
                        {c.active ? "Active" : "Paused"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {c.discount_type === "flat"
                        ? `₹${c.discount_value} flat discount`
                        : `${c.discount_value}% off`}{" "}
                      • {c.used_count || 0} / {c.max_uses ?? "∞"} uses
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => toggleActive(c)}>
                    <Power className="h-3.5 w-3.5" />
                    {c.active ? "Pause" : "Activate"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c)}
                    className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete coupon"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
