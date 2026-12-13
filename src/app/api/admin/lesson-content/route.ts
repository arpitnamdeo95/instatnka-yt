import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { pgUuid } from "@/lib/validation";

const McqSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(3),
  options: z.array(z.string().min(1)).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().default(""),
});

const FlashcardSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  hook: z.string().default(""),
});

const LinkSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  url: z.string().url(),
});

const SaveLessonContentSchema = z.object({
  partId: pgUuid(),
  monthTag: z.string().trim().max(32).default(""),
  topicTag: z.string().trim().max(48).default(""),
  paragraphs: z.string().max(25000).default(""),
  mcqs: z.array(McqSchema).max(50).default([]),
  flashcards: z.array(FlashcardSchema).max(50).default([]),
  links: z.array(LinkSchema).max(20).default([]),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ content: null });
  }

  const partId = req.nextUrl.searchParams.get("partId");
  if (!partId) {
    return NextResponse.json({ error: "Missing partId" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("audit_log")
    .select("details, created_at")
    .eq("entity", "lesson_content")
    .eq("entity_id", partId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({
    content: data?.details || {
      monthTag: "",
      topicTag: "",
      paragraphs: "",
      mcqs: [],
      flashcards: [],
      links: [],
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = SaveLessonContentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid lesson content." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { partId, ...payload } = parsed.data;

  const { error } = await admin.from("audit_log").insert({
    admin_id: auth.adminId,
    action: "save_lesson_content",
    entity: "lesson_content",
    entity_id: partId,
    details: payload,
  });

  if (error) {
    return NextResponse.json({ error: "Could not save lesson content." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, content: payload });
}
