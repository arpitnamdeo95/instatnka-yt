import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";
import { brandConfig } from "@/config/brand";
import { pgUuid } from "@/lib/validation";

const ReplySchema = z.object({
  id: pgUuid(),
  reply: z.string().trim().min(2, "Please write a reply first.").max(2000),
});

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, doubts: [] });
  }

  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("audit_log")
    .select("id, details, created_at")
    .eq("entity", "student_doubt")
    .order("created_at", { ascending: false })
    .limit(100);

  const doubts = (data || []).map((row) => ({
    id: row.id,
    studentName: String(row.details?.studentName || "Student"),
    studentEmail: String(row.details?.studentEmail || ""),
    lessonTitle: String(row.details?.lessonTitle || "General"),
    question: String(row.details?.question || ""),
    status: String(row.details?.status || "open"),
    reply: row.details?.reply ? String(row.details.reply) : null,
    repliedAt: row.details?.repliedAt ? String(row.details.repliedAt) : null,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ configured: true, doubts });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = ReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reply." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("audit_log")
    .select("id, details")
    .eq("id", parsed.data.id)
    .eq("entity", "student_doubt")
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Doubt not found." }, { status: 404 });
  }

  const repliedAt = new Date().toISOString();
  const updatedDetails = {
    ...(existing.details || {}),
    status: "answered",
    reply: parsed.data.reply,
    repliedAt,
  };

  const { error } = await admin
    .from("audit_log")
    .update({ details: updatedDetails })
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json({ error: "Could not save reply." }, { status: 500 });
  }

  const studentEmail = String(existing.details?.studentEmail || "");
  const lessonTitle = String(existing.details?.lessonTitle || "your course question");
  if (studentEmail) {
    await getEmailProvider()
      .sendBroadcast({
        to: studentEmail,
        subject: `Your InstantKA doubt on "${lessonTitle}" has been answered!`,
        title: "Your Mentor Replied to Your Doubt",
        message: `Question: "${String(existing.details?.question || "")}"\n\nAnswer:\n${parsed.data.reply}`,
        ctaLabel: "Open My Dashboard",
        ctaHref: `${brandConfig.domain}/dashboard`,
      })
      .catch(() => {});
  }

  return NextResponse.json({ ok: true, repliedAt });
}
