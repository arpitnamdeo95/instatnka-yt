import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(6).max(24),
  email: z.string().trim().email(),
  utm: z
    .object({
      utm_source: z.string().nullable().optional(),
      utm_medium: z.string().nullable().optional(),
      utm_campaign: z.string().nullable().optional(),
      utm_content: z.string().nullable().optional(),
      utm_term: z.string().nullable().optional(),
      fbclid: z.string().nullable().optional(),
      fbp: z.string().nullable().optional(),
      fbc: z.string().nullable().optional(),
    })
    .passthrough()
    .optional(),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`lead_${ip}`, 15, 60_000).allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lead details" }, { status: 400 });
    }

    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const { name, phone, email, utm } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();

    // 1. Check if this logged-in user or email already has an active paid course
    let userId: string | null = null;
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user && user.email?.toLowerCase() === cleanEmail) {
        userId = user.id;
      }
    } catch {
      // ignore if guest
    }

    if (!userId) {
      const { data: prof } = await admin
        .from("profiles")
        .select("id")
        .ilike("email", cleanEmail)
        .limit(1)
        .maybeSingle();
      if (prof?.id) userId = prof.id;
    }

    if (userId) {
      const { data: activePurchases } = await admin
        .from("course_purchases")
        .select("id, expires_at")
        .eq("user_id", userId)
        .eq("status", "active");

      const alreadyPaid = (activePurchases || []).some(
        (p) => !p.expires_at || new Date(p.expires_at).getTime() > Date.now()
      );
      if (alreadyPaid) {
        return NextResponse.json({ ok: true, skipped: "already_paid" });
      }
    }

    // 2. Enforce strict 1 Email = 1 Lead Row (never insert duplicate rows for same email)
    const { data: existingRows } = await admin
      .from("leads")
      .select("id, status, created_at")
      .ilike("email", cleanEmail)
      .order("created_at", { ascending: false });

    if (existingRows && existingRows.length > 0) {
      // Clean up any legacy duplicate rows if more than 1 exists
      if (existingRows.length > 1) {
        const duplicateIds = existingRows.slice(1).map((r) => r.id);
        await admin.from("leads").delete().in("id", duplicateIds);
      }

      const primary = existingRows[0];
      if (primary.status === "paid") {
        return NextResponse.json({ ok: true, skipped: "already_paid" });
      }

      const { error: updateErr } = await admin
        .from("leads")
        .update({
          name: name.trim(),
          phone: phone.trim(),
          email: cleanEmail,
          utm_source: utm?.utm_source ?? undefined,
          utm_medium: utm?.utm_medium ?? undefined,
          utm_campaign: utm?.utm_campaign ?? undefined,
          utm_content: utm?.utm_content ?? undefined,
          utm_term: utm?.utm_term ?? undefined,
          fbclid: utm?.fbclid ?? undefined,
          fbp: utm?.fbp ?? undefined,
          fbc: utm?.fbc ?? undefined,
        })
        .eq("id", primary.id);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, updated: true });
    }

    const { error } = await admin.from("leads").insert({
      name: name.trim(),
      phone: phone.trim(),
      email: cleanEmail,
      status: "initiated",
      utm_source: utm?.utm_source ?? null,
      utm_medium: utm?.utm_medium ?? null,
      utm_campaign: utm?.utm_campaign ?? null,
      utm_content: utm?.utm_content ?? null,
      utm_term: utm?.utm_term ?? null,
      fbclid: utm?.fbclid ?? null,
      fbp: utm?.fbp ?? null,
      fbc: utm?.fbc ?? null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
