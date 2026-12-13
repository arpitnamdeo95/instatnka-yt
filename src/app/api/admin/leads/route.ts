import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

const STATUS_PRIORITY: Record<string, number> = {
  paid: 4,
  follow_up: 3,
  initiated: 2,
  closed: 1,
};

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, leads: [] });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Strictly guarantee 1 Email = 1 Lead Row in Admin view
  const byEmail = new Map<string, (typeof data)[number]>();
  for (const row of data || []) {
    const key = String(row.email || row.phone || row.id).trim().toLowerCase();
    const existing = byEmail.get(key);
    if (!existing) {
      byEmail.set(key, row);
    } else {
      const currPrio = STATUS_PRIORITY[row.status] || 0;
      const existPrio = STATUS_PRIORITY[existing.status] || 0;
      if (currPrio > existPrio) {
        byEmail.set(key, { ...existing, status: row.status });
      }
    }
  }

  return NextResponse.json({ configured: true, leads: Array.from(byEmail.values()) });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const { id, status } = await req.json();
  const { data: target } = await admin
    .from("leads")
    .select("email")
    .eq("id", id)
    .maybeSingle();

  const query = target?.email
    ? admin.from("leads").update({ status }).ilike("email", target.email.trim())
    : admin.from("leads").update({ status }).eq("id", id);

  const { error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
