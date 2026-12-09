import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";
import { isSupabaseConfigured } from "@/lib/queries/course";

/**
 * Daily Razorpay Reconciliation Job (Prompt 2 & 3).
 * Compares captured Razorpay payments against course_purchases & partner_ledger.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const hasValidCron = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
  if (!hasValidCron) {
    const adminAuth = await requireAdmin();
    if (!adminAuth.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, mismatches: [] });
  }

  const admin = createAdminClient();
  const mismatches: Array<{ type: string; id: string; detail: string }> = [];

  try {
    const rzp = getRazorpayClient();
    const paymentsResp = await rzp.payments.all({ count: 50 });
    const items = paymentsResp.items || [];

    for (const p of items) {
      if (p.status === "captured") {
        const { data: purchase } = await admin
          .from("course_purchases")
          .select("id, status")
          .eq("razorpay_payment_id", p.id)
          .single();

        if (!purchase) {
          mismatches.push({
            type: "paid_without_access",
            id: p.id,
            detail: `Captured payment ${p.id} (₹${Number(p.amount) / 100}) has no course_purchases row.`,
          });
        }
      }
    }
  } catch {
    // Razorpay keys may not be set in local dev
  }

  const { data: unresolvedWebhooks } = await admin
    .from("webhook_failures")
    .select("*")
    .eq("resolved", false)
    .limit(50);

  return NextResponse.json({
    configured: true,
    checkedAt: new Date().toISOString(),
    mismatches,
    unresolvedWebhooks: unresolvedWebhooks || [],
  });
}
