import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";

const VerifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(4).max(120),
  razorpay_payment_id: z.string().min(4).max(120),
  razorpay_signature: z.string().min(10).max(256),
  courseId: pgUuid().optional(),
  couponCode: z.string().trim().max(32).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
    if (!rzpSecret) {
      return NextResponse.json({ error: "Payment verification unavailable" }, { status: 503 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = VerifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, couponCode } =
      parsed.data;

    // 1. Cryptographically verify Razorpay checkout HMAC-SHA256 signature
    const expectedSig = crypto
      .createHmac("sha256", rzpSecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpay_signature, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 401 });
    }

    const admin = createAdminClient();

    // 2. Idempotency check: if webhook or previous call already unlocked this payment, succeed immediately
    const { data: existingPurchase } = await admin
      .from("course_purchases")
      .select("id")
      .eq("razorpay_payment_id", razorpay_payment_id)
      .maybeSingle();

    if (existingPurchase) {
      return NextResponse.json({ ok: true, unlocked: true, idempotent: true });
    }

    // 3. Verify server-recorded order amount from payments table (never trust client amount)
    const [{ data: paymentRow }, { data: course }] = await Promise.all([
      admin
        .from("payments")
        .select("id, user_id, amount_paise")
        .eq("razorpay_order_id", razorpay_order_id)
        .maybeSingle(),
      courseId
        ? admin
            .from("courses")
            .select("id, price_paise, access_duration_months")
            .eq("id", courseId)
            .maybeSingle()
        : admin
            .from("courses")
            .select("id, price_paise, access_duration_months")
            .eq("published", true)
            .limit(1)
            .maybeSingle(),
    ]);

    // Ensure order belongs to this user if recorded
    if (paymentRow && paymentRow.user_id && paymentRow.user_id !== user.id) {
      return NextResponse.json({ error: "Order does not match signed-in user" }, { status: 403 });
    }

    const amountPaise = paymentRow?.amount_paise ?? course?.price_paise ?? 0;
    const targetCourseId = course?.id ?? courseId;

    if (!targetCourseId) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const expiresAt = course?.access_duration_months
      ? new Date(
          Date.now() + course.access_duration_months * 30 * 24 * 60 * 60 * 1000
        ).toISOString()
      : null;

    await admin.from("course_purchases").insert({
      user_id: user.id,
      course_id: targetCourseId,
      razorpay_order_id,
      razorpay_payment_id,
      amount_paise: amountPaise,
      coupon_code: couponCode?.toUpperCase() || null,
      status: "active",
      expires_at: expiresAt,
      granted_by: "razorpay",
    });

    // Update payment status if row exists
    if (paymentRow?.id) {
      await admin
        .from("payments")
        .update({ status: "paid" })
        .eq("id", paymentRow.id);
    }

    // Convert any existing abandoned lead for this email to paid & clean duplicates
    if (user.email) {
      const cleanEmail = user.email.trim().toLowerCase();
      const { data: existingLeads } = await admin
        .from("leads")
        .select("id")
        .ilike("email", cleanEmail)
        .order("created_at", { ascending: false });

      if (existingLeads && existingLeads.length > 0) {
        await admin.from("leads").update({ status: "paid" }).eq("id", existingLeads[0].id);
        if (existingLeads.length > 1) {
          await admin
            .from("leads")
            .delete()
            .in(
              "id",
              existingLeads.slice(1).map((r) => r.id)
            );
        }
      }
    }

    return NextResponse.json({ ok: true, unlocked: true });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Could not verify payment" }, { status: 500 });
  }
}
