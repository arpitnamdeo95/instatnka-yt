import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { DEMO_SINGLE_COURSE } from "@/lib/course-data";

const CreateOrderSchema = z.object({
  courseId: z.string().uuid().optional(),
  couponCode: z.string().trim().max(32).optional(),
  guest: z
    .object({
      name: z.string().min(1).max(120),
      phone: z.string().min(8).max(20),
      email: z.string().email(),
    })
    .optional(),
  utm: z
    .object({
      utm_source: z.string().optional(),
      utm_campaign: z.string().optional(),
      utm_content: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  try {
    const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (
      !rzpKey ||
      !rzpSecret ||
      rzpKey.includes("xxxxxxxx") ||
      !supabaseUrl ||
      supabaseUrl.includes("placeholder")
    ) {
      return NextResponse.json(
        { error: "Razorpay payment gateway is not configured on this server yet." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout details" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Strictly require authenticated user before creating any payment order
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to your account before making a payment." },
        { status: 401 }
      );
    }

    const rl = checkRateLimit(`order:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const admin = createAdminClient();
    const courseQuery = parsed.data.courseId
      ? admin.from("courses").select("*").eq("id", parsed.data.courseId).single()
      : admin.from("courses").select("*").eq("published", true).limit(1).single();
    const { data: course } = await courseQuery;

    const basePricePaise = course
      ? course.countdown_end_at && new Date(course.countdown_end_at).getTime() < Date.now()
        ? course.original_price_paise
        : course.price_paise
      : DEMO_SINGLE_COURSE.priceInr * 100;

    let amountPaise = basePricePaise;

    if (parsed.data.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", parsed.data.couponCode.toUpperCase())
        .eq("active", true)
        .single();

      if (coupon) {
        const notExpired =
          !coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now();
        const underLimit = !coupon.max_uses || (coupon.used_count || 0) < coupon.max_uses;
        if (notExpired && underLimit) {
          const discountPaise =
            coupon.discount_type === "percent"
              ? Math.floor((amountPaise * coupon.discount_value) / 100)
              : coupon.discount_value * 100;
          amountPaise = Math.max(100, amountPaise - discountPaise);
        }
      }
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `ika_${Date.now()}`,
      notes: {
        platform: "instantka",
        user_id: user?.id ?? "",
        course_id: course?.id ?? DEMO_SINGLE_COURSE.id,
        guest_name: parsed.data.guest?.name ?? "",
        guest_phone: parsed.data.guest?.phone ?? "",
        guest_email: parsed.data.guest?.email ?? user?.email ?? "",
        coupon_code: parsed.data.couponCode?.toUpperCase() ?? "",
        utm_source: parsed.data.utm?.utm_source ?? "",
        utm_campaign: parsed.data.utm?.utm_campaign ?? "",
        utm_content: parsed.data.utm?.utm_content ?? "",
      },
    });

    if (user) {
      await admin.from("payments").insert({
        user_id: user.id,
        razorpay_order_id: order.id,
        amount_paise: amountPaise,
        status: "created",
      });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: rzpKey,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
