import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";

const CreateOrderSchema = z.object({
  planId: z.string().uuid().optional(),
  couponCode: z.string().trim().max(32).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: plan } = await admin
      .from("plans")
      .select("*")
      .eq("active", true)
      .limit(1)
      .single();

    if (!plan) {
      return NextResponse.json({ error: "No active plan found" }, { status: 404 });
    }

    let amountPaise = plan.price_paise;

    if (parsed.data.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", parsed.data.couponCode.toUpperCase())
        .eq("active", true)
        .single();

      if (coupon) {
        const discount =
          coupon.discount_type === "percent"
            ? Math.floor((amountPaise * coupon.discount_value) / 100)
            : coupon.discount_value;
        amountPaise = Math.max(100, amountPaise - discount);
      }
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `ika_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        user_id: user.id,
        plan_id: plan.id,
      },
    });

    await admin.from("payments").insert({
      user_id: user.id,
      razorpay_order_id: order.id,
      amount_paise: amountPaise,
      status: "created",
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
