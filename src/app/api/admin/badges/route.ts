import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ unpaidLeads: 0 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ unpaidLeads: 0 }, { status: auth.status });
  }

  const admin = createAdminClient();
  const { data: leads } = await admin
    .from("leads")
    .select("email, phone, status")
    .order("created_at", { ascending: false })
    .limit(300);

  const statusByEmail = new Map<string, string>();
  const prio: Record<string, number> = { paid: 4, follow_up: 3, initiated: 2, closed: 1 };
  for (const l of leads || []) {
    const key = String(l.email || l.phone || "").trim().toLowerCase();
    if (!key) continue;
    const prev = statusByEmail.get(key);
    if (!prev || (prio[l.status] || 0) > (prio[prev] || 0)) {
      statusByEmail.set(key, l.status);
    }
  }

  let unpaidLeads = 0;
  for (const st of statusByEmail.values()) {
    if (st !== "paid" && st !== "closed") unpaidLeads += 1;
  }

  return NextResponse.json({ unpaidLeads });
}
