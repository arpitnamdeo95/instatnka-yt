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
      recentLeads: [],
      counts: {
        students: 0,
        purchases: 0,
        refunded: 0,
        leads: 0,
        revenueInr: 0,
        coupons: 0,
        securityEvents: 0,
        completedParts: 0,
      },
    });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const [
    { data: profiles },
    { data: authUsersData },
    { data: purchases },
    { data: leads },
    { data: securityLogs },
    { data: auditLogs },
    { count: couponsCount },
    { count: completedPartsCount },
  ] = await Promise.all([
    admin.from("profiles").select("id, name, phone, role"),
    admin.auth.admin.listUsers({ perPage: 500 }),
    admin
      .from("course_purchases")
      .select("id, user_id, razorpay_payment_id, amount_paise, status, created_at, expires_at")
      .order("created_at", { ascending: false })
      .limit(150),
    admin
      .from("leads")
      .select("id, name, email, phone, utm_source, utm_campaign, utm_content, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("security_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    admin
      .from("audit_log")
      .select("id, action, entity, details, created_at")
      .order("created_at", { ascending: false })
      .limit(25),
    admin.from("coupons").select("id", { count: "exact", head: true }),
    admin.from("part_progress").select("id", { count: "exact", head: true }).eq("completed", true),
  ]);

  const emailById = new Map<string, string>();
  for (const u of authUsersData?.users || []) {
    emailById.set(u.id, u.email || "");
  }

  const profileById = new Map<string, { name: string | null; phone: string | null }>();
  for (const p of profiles || []) {
    profileById.set(p.id, { name: p.name, phone: p.phone });
  }

  const enrichedPayments = (purchases || []).map((p) => {
    const prof = profileById.get(p.user_id);
    return {
      ...p,
      buyer_name: prof?.name || "Student",
      buyer_email: emailById.get(p.user_id) || "",
      buyer_phone: prof?.phone || "",
    };
  });

  const activePurchases = enrichedPayments.filter((p) => p.status === "active");
  const refundedPurchases = enrichedPayments.filter((p) => p.status === "refunded");
  const revenueInr = Math.round(
    activePurchases.reduce((sum, p) => sum + (p.amount_paise || 0), 0) / 100
  );

  // Deduplicate leads by email (1 Email = 1 Lead) for accurate Admin Home & UTM stats
  const uniqueLeadsMap = new Map<string, NonNullable<typeof leads>[number]>();
  for (const l of leads || []) {
    const key = String(l.email || l.phone || l.id).trim().toLowerCase();
    const prev = uniqueLeadsMap.get(key);
    if (!prev) {
      uniqueLeadsMap.set(key, l);
    } else if (l.status === "paid" && prev.status !== "paid") {
      uniqueLeadsMap.set(key, { ...prev, status: "paid" });
    }
  }
  const uniqueLeads = Array.from(uniqueLeadsMap.values());

  const utmMap = new Map<
    string,
    { source: string; campaign: string; leads: number; paid: number }
  >();
  for (const l of uniqueLeads) {
    const source = l.utm_source || "direct";
    const campaign = l.utm_campaign || "(none)";
    const key = `${source}::${campaign}`;
    const curr = utmMap.get(key) || { source, campaign, leads: 0, paid: 0 };
    curr.leads += 1;
    if (l.status === "paid") curr.paid += 1;
    utmMap.set(key, curr);
  }

  const enrichedSecurityLogs = (securityLogs || []).map((s) => ({
    ...s,
    user_email: s.user_id ? emailById.get(s.user_id) || null : null,
    user_name: s.user_id ? profileById.get(s.user_id)?.name || null : null,
  }));

  return NextResponse.json({
    configured: true,
    payments: enrichedPayments,
    securityLogs: enrichedSecurityLogs,
    recentLeads: uniqueLeads.slice(0, 6),
    auditLogs: (auditLogs || []).map((a) => ({
      id: a.id,
      action: a.action,
      target_type: a.entity,
      details: a.details,
      created_at: a.created_at,
    })),
    utmStats: Array.from(utmMap.values()),
    counts: {
      students: (profiles || []).length,
      purchases: activePurchases.length,
      refunded: refundedPurchases.length,
      leads: uniqueLeads.length,
      revenueInr,
      coupons: couponsCount || 0,
      securityEvents: (securityLogs || []).length,
      completedParts: completedPartsCount || 0,
    },
  });
}
