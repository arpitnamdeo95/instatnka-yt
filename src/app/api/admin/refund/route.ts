import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateLedgerEntry, type ShareBase } from "@/lib/ledger";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { purchaseId } = await req.json();
  if (!purchaseId) {
    return NextResponse.json({ error: "Missing purchaseId" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: purchase } = await admin
    .from("course_purchases")
    .select("*")
    .eq("id", purchaseId)
    .single();

  if (!purchase) {
    return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
  }

  await admin
    .from("course_purchases")
    .update({ status: "refunded", updated_at: new Date().toISOString() })
    .eq("id", purchaseId);

  const { data: ledgerRow } = await admin
    .from("partner_ledger")
    .select("*")
    .eq("purchase_id", purchaseId)
    .single();

  if (ledgerRow) {
    const recalc = calculateLedgerEntry({
      grossPaise: ledgerRow.gross_paise,
      gstBps: 1800,
      gatewayFeePaise: ledgerRow.gateway_fee_paise,
      refundPaise: purchase.amount_paise,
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

  await logAdminAction({
    adminId: auth.adminId,
    action: "issue_refund",
    entity: "course_purchases",
    entityId: purchaseId,
  });

  return NextResponse.json({ ok: true, refunded: true });
}
