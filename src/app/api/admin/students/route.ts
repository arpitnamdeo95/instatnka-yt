import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, fetchLiveCourse } from "@/lib/queries/course";
import { pgUuid } from "@/lib/validation";

const StudentActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("extend_access"),
    studentId: pgUuid(),
    extraDays: z.number().int().min(1).max(1095),
  }),
  z.object({
    action: z.literal("revoke_access"),
    studentId: pgUuid(),
  }),
  z.object({
    action: z.literal("set_role"),
    studentId: pgUuid(),
    role: z.enum(["student", "partner", "admin"]),
  }),
]);

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, students: [] });
  }

  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createAdminClient();
  const [{ data: profiles }, { data: authUsersData }, { data: purchases }, { data: progressRows }] =
    await Promise.all([
      admin
        .from("profiles")
        .select("id, name, email, phone, role, trial_ends_at, created_at")
        .order("created_at", { ascending: false })
        .limit(500),
      admin.auth.admin.listUsers({ perPage: 500 }),
      admin
        .from("course_purchases")
        .select("id, user_id, status, amount_paise, created_at, expires_at")
        .order("created_at", { ascending: false }),
      admin.from("part_progress").select("user_id, completed").eq("completed", true),
    ]);

  const emailById = new Map<string, string>();
  const lastSignInById = new Map<string, string | null>();
  for (const u of authUsersData?.users || []) {
    emailById.set(u.id, u.email || "");
    lastSignInById.set(u.id, u.last_sign_in_at || null);
  }

  const activePurchaseByUser = new Map<
    string,
    { id: string; status: string; amount_paise: number; expires_at: string; created_at: string }
  >();
  for (const p of purchases || []) {
    if (!activePurchaseByUser.has(p.user_id) || p.status === "active") {
      if (!activePurchaseByUser.has(p.user_id) || activePurchaseByUser.get(p.user_id)?.status !== "active") {
        activePurchaseByUser.set(p.user_id, p);
      }
    }
  }

  const completedByUser = new Map<string, number>();
  for (const pr of progressRows || []) {
    completedByUser.set(pr.user_id, (completedByUser.get(pr.user_id) || 0) + 1);
  }

  const students = (profiles || []).map((prof) => {
    const pur = activePurchaseByUser.get(prof.id);
    const hasActiveCourse =
      pur?.status === "active" &&
      (!pur.expires_at || new Date(pur.expires_at).getTime() > Date.now());

    return {
      id: prof.id,
      name: prof.name || "Unnamed User",
      email: prof.email || emailById.get(prof.id) || "—",
      phone: prof.phone || "—",
      role: prof.role || "student",
      accessStatus: hasActiveCourse
        ? "Enrolled"
        : pur?.status === "refunded"
        ? "Refunded"
        : "Free Preview",
      expiresAt: pur?.expires_at || prof.trial_ends_at || null,
      completedParts: completedByUser.get(prof.id) || 0,
      lastSignInAt: lastSignInById.get(prof.id) || null,
      createdAt: prof.created_at,
    };
  });

  return NextResponse.json({ configured: true, students });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  // Support legacy payload { studentId, extraDays } cleanly
  const normalized = body.action ? body : { action: "extend_access", ...body };
  const parsed = StudentActionSchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const data = parsed.data;

  if (data.action === "set_role") {
    const { error } = await admin
      .from("profiles")
      .update({ role: data.role })
      .eq("id", data.studentId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "update_user_role",
      entity: "profiles",
      entityId: data.studentId,
      details: { role: data.role },
    });

    return NextResponse.json({ ok: true, role: data.role });
  }

  if (data.action === "revoke_access") {
    const { error } = await admin
      .from("course_purchases")
      .update({ status: "revoked" })
      .eq("user_id", data.studentId)
      .eq("status", "active");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "revoke_course_access",
      entity: "course_purchases",
      entityId: data.studentId,
      details: {},
    });

    return NextResponse.json({ ok: true });
  }

  // extend_access: extend existing active purchase OR grant new manual enrollment
  const { course } = await fetchLiveCourse();
  if (!course) {
    return NextResponse.json({ error: "No published course found" }, { status: 404 });
  }

  const { data: existing } = await admin
    .from("course_purchases")
    .select("id, expires_at")
    .eq("user_id", data.studentId)
    .eq("course_id", course.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  const baseMs = existing?.expires_at
    ? Math.max(Date.now(), new Date(existing.expires_at).getTime())
    : Date.now();
  const nextExpiresAt = new Date(baseMs + data.extraDays * 86400_000).toISOString();

  if (existing) {
    await admin
      .from("course_purchases")
      .update({ expires_at: nextExpiresAt })
      .eq("id", existing.id);
  } else {
    await admin.from("course_purchases").insert({
      user_id: data.studentId,
      course_id: course.id,
      amount_paise: 0,
      status: "active",
      expires_at: nextExpiresAt,
      razorpay_payment_id: `manual_grant_${Date.now()}`,
    });
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "extend_course_access",
    entity: "course_purchases",
    entityId: data.studentId,
    details: { extraDays: data.extraDays, nextExpiresAt },
  });

  return NextResponse.json({ ok: true, expiresAt: nextExpiresAt });
}
