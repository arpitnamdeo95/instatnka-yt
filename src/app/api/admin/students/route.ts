import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

const ExtendStudentSchema = z.object({
  studentId: z.string().uuid(),
  extraDays: z.number().int().min(1).max(365),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = ExtendStudentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("trial_ends_at")
    .eq("id", parsed.data.studentId)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  const baseDate = Math.max(Date.now(), new Date(profile.trial_ends_at).getTime());
  const nextEndsAt = new Date(baseDate + parsed.data.extraDays * 86400_000).toISOString();

  await admin
    .from("profiles")
    .update({ trial_ends_at: nextEndsAt })
    .eq("id", parsed.data.studentId);

  await logAdminAction({
    adminId: auth.adminId,
    action: "extend_trial",
    entity: "profiles",
    entityId: parsed.data.studentId,
    details: { extraDays: parsed.data.extraDays, nextEndsAt },
  });

  return NextResponse.json({ ok: true, trial_ends_at: nextEndsAt });
}
