import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEmailProvider } from "@/lib/email/provider";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const paymentEntity = event.payload?.payment?.entity;
  if (!paymentEntity) {
    return NextResponse.json({ error: "Malformed payload" }, { status: 400 });
  }

  const orderId: string = paymentEntity.order_id;
  const paymentId: string = paymentEntity.id;

  const admin = createAdminClient();

  // Idempotency check: if already captured, return 200 immediately
  const { data: existingPayment } = await admin
    .from("payments")
    .select("*")
    .eq("razorpay_order_id", orderId)
    .single();

  if (!existingPayment) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (existingPayment.status === "captured") {
    return NextResponse.json({ received: true, idempotent: true });
  }

  // Mark payment captured
  await admin
    .from("payments")
    .update({
      razorpay_payment_id: paymentId,
      status: "captured",
      raw_payload: event,
    })
    .eq("id", existingPayment.id);

  // Activate subscription
  const { data: plan } = await admin
    .from("plans")
    .select("*")
    .eq("active", true)
    .limit(1)
    .single();

  const durationDays = plan?.duration_days ?? 365;
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + durationDays * 24 * 60 * 60 * 1000);

  if (plan) {
    await admin.from("subscriptions").insert({
      user_id: existingPayment.user_id,
      plan_id: plan.id,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      is_active: true,
    });
  }

  // Send receipt email
  const { data: profile } = await admin
    .from("profiles")
    .select("email, name")
    .eq("id", existingPayment.user_id)
    .single();

  if (profile?.email) {
    await getEmailProvider().sendReceipt({
      to: profile.email,
      studentName: profile.name || "Student",
      amountInr: Math.round(existingPayment.amount_paise / 100),
      paymentId,
    });
  }

  return NextResponse.json({ received: true, activated: true });
}
