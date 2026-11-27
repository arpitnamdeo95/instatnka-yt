"use client";

import React, { useState } from "react";
import { Plus, Tag } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminCouponsPage() {
  const [priceInr, setPriceInr] = useState("449");

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Coupons, Pricing & Referrals
        </h1>
        <p className="text-sm text-slate-500">
          Edit the yearly plan price, manage discount codes, and set referral rewards.
        </p>
      </div>

      {/* Plan Price Editor */}
      <Card className="p-6 space-y-4">
        <h2 className="font-display font-bold text-slate-900">Yearly Plan Price</h2>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Price in INR (₹)
            </label>
            <input
              type="number"
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              className="h-10 w-40 px-3 rounded-xl border border-slate-200 text-sm font-bold"
            />
          </div>
          <Button variant="primary" size="md">Save Plan Price</Button>
        </div>
      </Card>

      {/* Coupons List */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-slate-900">Active Coupons</h2>
          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4" /> New Coupon
          </Button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <Tag className="h-5 w-5 text-indigo-600" />
            <div>
              <p className="font-mono font-bold text-slate-900">SSC50</p>
              <p className="text-xs text-slate-500">₹50 flat discount • 18 / 500 uses</p>
            </div>
          </div>
          <Badge variant="success">Active</Badge>
        </div>
      </Card>
    </div>
  );
}
