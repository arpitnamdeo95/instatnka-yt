import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MICROGK_ACCESS_COOKIE,
  createAccessCookieToken,
  grantEntitlementForOrder,
  normalizeIndianPhone,
} from "@/lib/microgk-entitlement";
import { createAdminClient } from "@/lib/supabase/admin";

const VerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  phone: z.string().min(10).max(16),
  anonId: z.string().optional(),
  includesTop500Addon: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret is not configured." },
        { status: 503 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigA = Buffer.from(razorpay_signature, "hex");
    const sigB = Buffer.from(expectedSig, "hex");
    if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    let orderUuid: string | null = null;
    let includesTop500 = Boolean(parsed.data.includesTop500Addon);

    try {
      const supabase = createAdminClient();
      const { data: orderRow } = await supabase
        .from("mgk_orders")
        .update({
          razorpay_payment_id,
          status: "paid",
          paid_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", razorpay_order_id)
        .select("id, includes_top500_addon")
        .maybeSingle();

      if (orderRow) {
        orderUuid = String(orderRow.id);
        includesTop500 = Boolean(orderRow.includes_top500_addon);
      }
    } catch {
      // ignore if migration not applied yet
    }

    const { expiresAt } = await grantEntitlementForOrder({
      phone: cleanPhone,
      anonId: parsed.data.anonId || null,
      orderId: orderUuid,
      includesTop500Addon: includesTop500,
    });

    const token = createAccessCookieToken(cleanPhone, expiresAt);
    const res = NextResponse.json({
      unlocked: true,
      phone: cleanPhone,
      expiresAt,
    });

    res.cookies.set(MICROGK_ACCESS_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
