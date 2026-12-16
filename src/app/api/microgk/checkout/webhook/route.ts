import crypto from "crypto";
import { NextResponse } from "next/server";
import { grantEntitlementForOrder } from "@/lib/microgk-entitlement";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret missing" }, { status: 503 });
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  try {
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            notes?: Record<string, string>;
          };
        };
      };
    };

    const payment = event.payload?.payment?.entity;
    const orderId = payment?.order_id;
    const paymentId = payment?.id;

    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    const supabase = createAdminClient();

    if (event.event === "payment.captured" || event.event === "order.paid") {
      // Idempotent update — safe on repeat webhooks
      const { data: orderRow } = await supabase
        .from("mgk_orders")
        .update({
          razorpay_payment_id: paymentId || null,
          status: "paid",
          paid_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", orderId)
        .select("id, phone, anon_id, includes_top500_addon")
        .maybeSingle();

      const phone = orderRow?.phone || payment?.notes?.phone;
      if (phone) {
        await grantEntitlementForOrder({
          phone: String(phone),
          anonId: orderRow?.anon_id ? String(orderRow.anon_id) : payment?.notes?.anon_id || null,
          orderId: orderRow?.id ? String(orderRow.id) : null,
          includesTop500Addon: Boolean(orderRow?.includes_top500_addon),
        });
      }
    } else if (event.event === "payment.failed") {
      await supabase
        .from("mgk_orders")
        .update({ status: "failed" })
        .eq("razorpay_order_id", orderId)
        .neq("status", "paid");
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ received: true });
  }
}
