import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { DEMO_SINGLE_COURSE } from "@/lib/course-data";
import { pgUuid } from "@/lib/validation";

const CreateOrderSchema = z.object({
  courseId: pgUuid().optional(),
  couponCode: z.string().trim().max(32).optional(),
  guest: z
    .object({
      name: z.string().trim().min(1).max(120),
      phone: z.string().trim().min(6).max(24),
      email: z.string().trim().email(),
    })
    .optional(),
  utm: z
    .object({
      utm_source: z.string().nullable().optional(),
      utm_campaign: z.string().nullable().optional(),
      utm_content: z.string().nullable().optional(),
    })
    .passthrough()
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

    const body = await req.json().catch(() => null);
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid name and 10-digit mobile number." },
        { status: 400 }
      );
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
      ? admin.from("courses").select("*").eq("id", parsed.data.courseId).maybeSingle()
      : admin.from("courses").select("*").eq("published", true).limit(1).maybeSingle();
    const { data: course } = await courseQuery;

    const targetCourseId = course?.id ?? DEMO_SINGLE_COURSE.id;

    // Prevent 1 user/email from accidentally paying twice for the same active course
    const { data: existingPurchase } = await admin
      .from("course_purchases")
      .select("id, expires_at")
      .eq("user_id", user.id)
      .eq("course_id", targetCourseId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      existingPurchase &&
      (!existingPurchase.expires_at ||
        new Date(existingPurchase.expires_at).getTime() > Date.now())
    ) {
      return NextResponse.json(
        {
          error:
            "You already have active Premium access to this course on your account! Refresh your dashboard to start learning.",
        },
        { status: 409 }
      );
    }

    // Always use Admin's configured selling price (price_paise), never original_price_paise (crossed-out MRP)
    const basePricePaise =
      course && typeof course.price_paise === "number" && course.price_paise >= 100
        ? course.price_paise
        : DEMO_SINGLE_COURSE.priceInr * 100;

    let amountPaise = basePricePaise;

    if (parsed.data.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", parsed.data.couponCode.toUpperCase())
        .eq("active", true)
        .maybeSingle();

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
        user_id: user.id,
        course_id: course?.id ?? DEMO_SINGLE_COURSE.id,
        guest_name: parsed.data.guest?.name ?? "",
        guest_phone: parsed.data.guest?.phone ?? "",
        guest_email: parsed.data.guest?.email ?? user.email ?? "",
        coupon_code: parsed.data.couponCode?.toUpperCase() ?? "",
        utm_source: String(parsed.data.utm?.utm_source ?? ""),
        utm_campaign: String(parsed.data.utm?.utm_campaign ?? ""),
        utm_content: String(parsed.data.utm?.utm_content ?? ""),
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
      keyId: rzpKey,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
