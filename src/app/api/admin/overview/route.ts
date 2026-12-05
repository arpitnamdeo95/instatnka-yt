import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      payments: [],
      securityLogs: [],
      utmStats: [],
      auditLogs: [],
      counts: { students: 0, purchases: 0, leads: 0, revenueInr: 0 },
    });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const [
    { count: studentsCount },
    { data: purchases },
    { data: leads },
    { data: securityLogs },
    { data: auditLogs },
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin
      .from("course_purchases")
      .select("id, user_id, razorpay_payment_id, amount_paise, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    admin.from("leads").select("utm_source, utm_campaign, utm_content, status"),
    admin
      .from("security_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("audit_log")
      .select("id, action, entity, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const activePurchases = (purchases || []).filter(
    (p: { status: string; amount_paise: number }) => p.status === "active"
  );
  const revenueInr = Math.round(
    activePurchases.reduce(
      (sum: number, p: { amount_paise: number }) => sum + (p.amount_paise || 0),
      0
    ) / 100
  );

  const utmMap = new Map<
    string,
    { source: string; campaign: string; leads: number; paid: number }
  >();
  for (const l of leads || []) {
    const source = l.utm_source || "direct";
    const campaign = l.utm_campaign || "(none)";
    const key = `${source}::${campaign}`;
    const curr = utmMap.get(key) || { source, campaign, leads: 0, paid: 0 };
    curr.leads += 1;
    if (l.status === "paid") curr.paid += 1;
    utmMap.set(key, curr);
  }

  return NextResponse.json({
    configured: true,
    payments: purchases || [],
    securityLogs: securityLogs || [],
    auditLogs: (auditLogs || []).map((a) => ({
      id: a.id,
      action: a.action,
      target_type: a.entity,
      created_at: a.created_at,
    })),
    utmStats: Array.from(utmMap.values()),
    counts: {
      students: studentsCount || 0,
      purchases: activePurchases.length,
      leads: (leads || []).length,
      revenueInr,
    },
  });
}
