import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin-guard";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      ledger: [],
      adSpends: [],
      settings: null,
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" && profile?.role !== "partner") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [{ data: ledger }, { data: adSpends }, { data: settings }] = await Promise.all([
    admin.from("partner_ledger").select("*").order("occurred_at", { ascending: false }).limit(250),
    admin.from("ad_spend_entries").select("*").order("spend_date", { ascending: false }).limit(100),
    admin
      .from("partner_settings")
      .select("*")
      .order("effective_from", { ascending: false })
      .limit(1)
      .single(),
  ]);

  return NextResponse.json({
    configured: true,
    ledger: ledger || [],
    adSpends: adSpends || [],
    settings: settings || null,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const body = await req.json();
  if (body.type === "ad_spend") {
    const { data, error } = await admin
      .from("ad_spend_entries")
      .insert({
        spend_date: body.spendDate,
        platform: body.platform || "meta",
        campaign_name: body.campaignName || null,
        amount_paise: Math.max(0, Math.round(Number(body.amountInr) * 100)),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ adSpend: data });
  }

  if (body.type === "partner_settings") {
    const { data, error } = await admin
      .from("partner_settings")
      .insert({
        share_bps: Math.max(0, Math.min(10000, Number(body.shareBps))),
        share_base: body.shareBase,
        gst_bps: Number(body.gstBps || 1800),
        effective_from: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ settings: data });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
