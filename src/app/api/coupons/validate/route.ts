import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const ValidateCouponSchema = z.object({
  code: z.string().trim().min(1).max(32),
  basePricePaise: z.number().int().min(100).default(44900),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = ValidateCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, error: "Invalid coupon format" }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();
  const basePricePaise = parsed.data.basePricePaise;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
    if (code === "SSC50") {
      return NextResponse.json({
        valid: true,
        code,
        discountPaise: 5000,
        discountInr: 50,
      });
    }
    return NextResponse.json({ valid: false, error: "Invalid or expired coupon code." }, { status: 404 });
  }

  const admin = createAdminClient();
  const { data: coupon } = await admin
    .from("coupons")
    .select("*")
    .eq("code", code)
    .eq("active", true)
    .single();

  if (!coupon) {
    return NextResponse.json({ valid: false, error: "Invalid or expired coupon code." }, { status: 404 });
  }

  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ valid: false, error: "This coupon has expired." }, { status: 400 });
  }

  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
    return NextResponse.json({ valid: false, error: "Coupon usage limit reached." }, { status: 400 });
  }

  const rawDiscountPaise =
    coupon.discount_type === "percent"
      ? Math.floor((basePricePaise * coupon.discount_value) / 100)
      : coupon.discount_value * 100;

  // Never reduce final payable amount below ₹1 (100 paise) for Razorpay
  const discountPaise = Math.max(0, Math.min(rawDiscountPaise, Math.max(0, basePricePaise - 100)));

  return NextResponse.json({
    valid: true,
    code,
    discountPaise,
    discountInr: Math.round(discountPaise / 100),
  });
}
