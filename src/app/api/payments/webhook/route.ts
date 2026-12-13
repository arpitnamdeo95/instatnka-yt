import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEmailProvider } from "@/lib/email/provider";
import { calculateLedgerEntry, type ShareBase } from "@/lib/ledger";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          order_id?: string;
          id?: string;
          amount?: number;
          fee?: number;
          email?: string;
          contact?: string;
          notes?: Record<string, string>;
        };
      };
      refund?: { entity?: { amount?: number } };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 });
  }
  const admin = createAdminClient();
  const paymentEntity = event.payload?.payment?.entity;

  if (!paymentEntity || !paymentEntity.id || !paymentEntity.order_id) {
    return NextResponse.json({ received: true });
  }

  const orderId: string = paymentEntity.order_id;
  const paymentId: string = paymentEntity.id;
  const notes = paymentEntity.notes || {};

  // Handle refunds: revoke access and adjust partner ledger
  if (event.event === "payment.refunded" || event.event === "refund.created") {
    const refundAmount = event.payload?.refund?.entity?.amount ?? paymentEntity.amount ?? 0;

    await admin
      .from("course_purchases")
      .update({ status: "refunded", updated_at: new Date().toISOString() })
      .eq("razorpay_payment_id", paymentId);

    const { data: ledgerRow } = await admin
      .from("partner_ledger")
      .select("*")
      .eq("razorpay_payment_id", paymentId)
      .single();

    if (ledgerRow) {
      const recalc = calculateLedgerEntry({
        grossPaise: ledgerRow.gross_paise,
        gstBps: 1800,
        gatewayFeePaise: ledgerRow.gateway_fee_paise,
        refundPaise: refundAmount,
        shareBps: ledgerRow.share_bps,
        shareBase: ledgerRow.share_base as ShareBase,
      });

      await admin
        .from("partner_ledger")
        .update({
          refund_paise: recalc.refundPaise,
          gst_paise: recalc.gstPaise,
          net_paise: recalc.netPaise,
          partner_share_paise: recalc.partnerSharePaise,
        })
        .eq("id", ledgerRow.id);
    }

    return NextResponse.json({ received: true, refunded: true });
  }

  if (event.event === "payment.failed") {
    await admin
      .from("payments")
      .update({ status: "failed", raw_payload: event })
      .eq("razorpay_order_id", orderId);
    return NextResponse.json({ received: true, failed: true });
  }

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  // Safely ignore payments from other websites sharing the same client Razorpay account
  if (notes.platform !== "instantka" && !notes.course_id) {
    return NextResponse.json({ received: true, ignored: "non_instantka_order" });
  }

  // Idempotency check: if purchase already exists for this paymentId, return 200 immediately
  const { data: existingPurchase } = await admin
    .from("course_purchases")
    .select("id")
    .eq("razorpay_payment_id", paymentId)
    .single();

  if (existingPurchase) {
    return NextResponse.json({ received: true, idempotent: true });
  }

  // Resolve or auto-create user for guest checkout
  let userId: string | undefined = notes.user_id || undefined;
  const guestEmail: string | undefined = (notes.guest_email || paymentEntity.email)?.toLowerCase();
  const guestName: string = notes.guest_name || "Student";
  const guestPhone: string = notes.guest_phone || paymentEntity.contact || "";

  if (!userId && guestEmail) {
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", guestEmail)
      .single();

    if (existingProfile?.id) {
      userId = existingProfile.id;
    } else {
      const { data: createdUser } = await admin.auth.admin.createUser({
        email: guestEmail,
        email_confirm: true,
        user_metadata: { name: guestName, phone: guestPhone },
      });
      userId = createdUser.user?.id;
    }
  }

  if (!userId) {
    return NextResponse.json({ error: "Could not resolve buyer account" }, { status: 400 });
  }

  const amountPaise: number = paymentEntity.amount ?? 0;
  const gatewayFeePaise: number = paymentEntity.fee ?? Math.round(amountPaise * 0.02);

  // Grant course access (match exact purchased course_id when present)
  const { data: course } = notes.course_id
    ? await admin
        .from("courses")
        .select("id, access_duration_months")
        .eq("id", notes.course_id)
        .maybeSingle()
    : await admin
        .from("courses")
        .select("id, access_duration_months")
        .eq("published", true)
        .limit(1)
        .maybeSingle();

  const expiresAt = course?.access_duration_months
    ? new Date(
        Date.now() + course.access_duration_months * 30 * 24 * 60 * 60 * 1000
      ).toISOString()
    : null;

  const { data: purchase } = await admin
    .from("course_purchases")
    .insert({
      user_id: userId,
      course_id: notes.course_id || course?.id,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      amount_paise: amountPaise,
      coupon_code: notes.coupon_code || null,
      status: "active",
      expires_at: expiresAt,
      granted_by: "razorpay",
    })
    .select("id")
    .single();

  // Mark single matching abandoned lead (if any) as paid & remove any duplicate rows for that email
  if (guestEmail) {
    const { data: existingLeads } = await admin
      .from("leads")
      .select("id")
      .ilike("email", guestEmail)
      .order("created_at", { ascending: false });

    if (existingLeads && existingLeads.length > 0) {
      await admin
        .from("leads")
        .update({ status: "paid" })
        .eq("id", existingLeads[0].id);

      if (existingLeads.length > 1) {
        const dupIds = existingLeads.slice(1).map((r) => r.id);
        await admin.from("leads").delete().in("id", dupIds);
      }
    }
  }

  // Record Partner Revenue Ledger entry using effective-from settings
  const { data: partnerSetting } = await admin
    .from("partner_settings")
    .select("*")
    .lte("effective_from", new Date().toISOString())
    .order("effective_from", { ascending: false })
    .limit(1)
    .single();

  const shareBps = partnerSetting?.share_bps ?? 3000;
  const shareBase = (partnerSetting?.share_base ?? "net_of_fees_and_gst") as ShareBase;
  const gstBps = partnerSetting?.gst_bps ?? 1800;

  const ledger = calculateLedgerEntry({
    grossPaise: amountPaise,
    gstBps,
    gatewayFeePaise,
    shareBps,
    shareBase,
  });

  await admin.from("partner_ledger").insert({
    purchase_id: purchase?.id ?? null,
    razorpay_payment_id: paymentId,
    gross_paise: ledger.grossPaise,
    gst_paise: ledger.gstPaise,
    gateway_fee_paise: ledger.gatewayFeePaise,
    refund_paise: 0,
    net_paise: ledger.netPaise,
    share_bps: shareBps,
    share_base: shareBase,
    partner_share_paise: ledger.partnerSharePaise,
    utm_source: notes.utm_source || null,
    utm_campaign: notes.utm_campaign || null,
    utm_content: notes.utm_content || null,
  });

  // Send receipt & instant 1-click magic sign-in access email via Resend
  if (guestEmail) {
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");
    let magicSignInUrl: string | undefined;
    try {
      const { data: linkData } = await admin.auth.admin.generateLink({
        type: "magiclink",
        email: guestEmail,
      });
      if (linkData?.properties?.hashed_token) {
        magicSignInUrl = `${appUrl}/auth/callback?token_hash=${encodeURIComponent(
          linkData.properties.hashed_token
        )}&type=magiclink&next=%2Fdashboard`;
      }
    } catch {
      // fallback to standard /dashboard link
    }

    await getEmailProvider().sendReceipt({
      to: guestEmail,
      studentName: guestName,
      amountInr: Math.round(amountPaise / 100),
      paymentId,
      magicSignInUrl,
    });
  }

  return NextResponse.json({ received: true, activated: true });
}
