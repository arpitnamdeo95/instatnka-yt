import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { microgkConfig } from "@/config/microgk";
import { listPublishedModules } from "@/lib/microgk-db";
import { normalizeIndianPhone } from "@/lib/microgk-entitlement";
import { createAdminClient } from "@/lib/supabase/admin";

const OrderSchema = z.object({
  phone: z.string().min(10).max(16),
  anonId: z.string().min(4).max(120).optional(),
  includeTop500: z.boolean().optional(),
  utm: z.record(z.string(), z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = OrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    // Server-side price calculation ONLY — read authoritative live price from Admin courses table
    const { hasTop500Questions } = await listPublishedModules();
    const addonAllowed =
      Boolean(parsed.data.includeTop500) &&
      (microgkConfig.pricing.top500AddonAvailable || hasTop500Questions);

    let basePriceInr: number = microgkConfig.pricing.fullAccessInr;
    try {
      const supabaseAdmin = createAdminClient();
      const { data: liveCourse } = await supabaseAdmin
        .from("courses")
        .select("price_paise")
        .eq("published", true)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (liveCourse && typeof liveCourse.price_paise === "number" && liveCourse.price_paise >= 100) {
        basePriceInr = Math.round(liveCourse.price_paise / 100);
      }
    } catch {
      // fallback to config price if DB unreachable
    }

    const amountInr =
      basePriceInr + (addonAllowed ? microgkConfig.pricing.top500AddonInr : 0);
    const amountPaise = amountInr * 100;

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 503 }
      );
    }

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const receipt = `mgk_${Date.now().toString(36)}_${cleanPhone.slice(-4)}`;

    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        brand: microgkConfig.brandName,
        phone: cleanPhone,
        anon_id: parsed.data.anonId || "",
        includes_top500: addonAllowed ? "true" : "false",
      },
    });

    try {
      const supabase = createAdminClient();
      if (parsed.data.anonId) {
        await supabase.from("mgk_guests").upsert(
          {
            anon_id: parsed.data.anonId,
            phone: cleanPhone,
            utm_source: parsed.data.utm?.utm_source || null,
            utm_medium: parsed.data.utm?.utm_medium || null,
            utm_campaign: parsed.data.utm?.utm_campaign || null,
            utm_content: parsed.data.utm?.utm_content || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "anon_id" }
        );
      }

      await supabase.from("mgk_orders").insert({
        razorpay_order_id: order.id,
        anon_id: parsed.data.anonId || null,
        phone: cleanPhone,
        amount_paise: amountPaise,
        includes_top500_addon: addonAllowed,
        status: "created",
        utm_json: parsed.data.utm || {},
      });
    } catch {
      // Proceed even if mgk_orders migration hasn't been applied yet
    }

    return NextResponse.json({
      orderId: order.id,
      amountPaise,
      amountInr,
      currency: "INR",
      keyId,
      phone: cleanPhone,
      includesTop500Addon: addonAllowed,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create payment order." },
      { status: 500 }
    );
  }
}
