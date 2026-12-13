import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";

const McqRowSchema = z.object({
  text_en: z.string().trim().min(1),
  text_hi: z.string().optional().default(""),
  options: z.array(z.string().trim().min(1)).length(4),
  options_hi: z.array(z.string()).length(4).optional(),
  correct_index: z.coerce.number().int().min(0).max(3),
  explanation_en: z.string().optional().default(""),
  explanation_hi: z.string().optional().default(""),
  section_name: z.string().optional().default(""),
  difficulty: z.enum(["easy", "medium", "hard"]).optional().default("medium"),
});

const FlashcardRowSchema = z.object({
  front_en: z.string().trim().min(1),
  front_hi: z.string().optional().default(""),
  back_en: z.string().trim().min(1),
  back_hi: z.string().optional().default(""),
  hook: z.string().optional().default(""),
});

const BulkUploadSchema = z.object({
  targetType: z.enum(["questions", "flashcards", "mock"]),
  mockTestId: pgUuid().optional(),
  defaultSectionName: z.string().trim().max(80).optional(),
  partId: pgUuid().optional(),
  rows: z.array(z.union([McqRowSchema, FlashcardRowSchema])).min(1).max(500),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = BulkUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid bulk upload payload" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { targetType, mockTestId, defaultSectionName, partId, rows } = parsed.data;

  // Option A: Import MCQs or Flashcards directly into a Course Lesson (`audit_log` entity = 'lesson_content')
  if (partId) {
    const { data: latestRow } = await admin
      .from("audit_log")
      .select("details")
      .eq("entity", "lesson_content")
      .eq("entity_id", partId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const existing = (latestRow?.details || {}) as {
      monthTag?: string;
      topicTag?: string;
      paragraphs?: string;
      mcqs?: Array<Record<string, unknown>>;
      flashcards?: Array<Record<string, unknown>>;
      links?: Array<Record<string, unknown>>;
    };

    const existingMcqs = Array.isArray(existing.mcqs) ? existing.mcqs : [];
    const existingCards = Array.isArray(existing.flashcards) ? existing.flashcards : [];

    const nextPayload =
      targetType === "flashcards"
        ? {
            monthTag: existing.monthTag || "",
            topicTag: existing.topicTag || "",
            paragraphs: existing.paragraphs || "",
            mcqs: existingMcqs,
            flashcards: [
              ...existingCards,
              ...(rows as z.infer<typeof FlashcardRowSchema>[]).map((r, i) => ({
                id: `fc-csv-${Date.now()}-${i}`,
                front: r.front_en,
                back: r.back_en,
                hook: r.hook || "",
              })),
            ],
            links: Array.isArray(existing.links) ? existing.links : [],
          }
        : {
            monthTag: existing.monthTag || "",
            topicTag: existing.topicTag || "",
            paragraphs: existing.paragraphs || "",
            mcqs: [
              ...existingMcqs,
              ...(rows as z.infer<typeof McqRowSchema>[]).map((r, i) => ({
                id: `mcq-csv-${Date.now()}-${i}`,
                question: r.text_en,
                options: r.options,
                correctIndex: r.correct_index,
                explanation: r.explanation_en || "",
              })),
            ],
            flashcards: existingCards,
            links: Array.isArray(existing.links) ? existing.links : [],
          };

    const { error } = await admin.from("audit_log").insert({
      admin_id: auth.adminId,
      action: "save_lesson_content",
      entity: "lesson_content",
      entity_id: partId,
      details: nextPayload,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "bulk_upload_lesson",
      entity: "lesson_content",
      entityId: partId,
      details: { targetType, count: rows.length },
    });

    return NextResponse.json({ ok: true, imported: rows.length });
  }

  // Option B: Standalone Flashcards table
  if (targetType === "flashcards") {
    const payload = (rows as z.infer<typeof FlashcardRowSchema>[]).map((r) => ({
      front_en: r.front_en,
      front_hi: r.front_hi || null,
      back_en: r.back_en,
      back_hi: r.back_hi || null,
    }));
    const { error } = await admin.from("flashcards").insert(payload);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "bulk_upload",
      entity: "flashcards",
      details: { count: rows.length },
    });
    return NextResponse.json({ ok: true, imported: rows.length });
  }

  // Option C: Questions table (+ optional attachment to a Mock Test)
  const mcqRows = rows as z.infer<typeof McqRowSchema>[];
  const payload = mcqRows.map((r) => ({
    text_en: r.text_en,
    text_hi: r.text_hi || null,
    options: r.options.map((opt, idx) => ({
      en: opt,
      hi: r.options_hi?.[idx] || "",
    })),
    correct_index: r.correct_index,
    explanation_en: r.explanation_en || "Review the concept carefully for exam accuracy.",
    explanation_hi: r.explanation_hi || null,
    difficulty: r.difficulty || "medium",
  }));

  const { data: insertedQuestions, error: qErr } = await admin
    .from("questions")
    .insert(payload)
    .select("id");

  if (qErr || !insertedQuestions) {
    return NextResponse.json({ error: qErr?.message || "Failed to insert questions" }, { status: 500 });
  }

  if (targetType === "mock" && mockTestId) {
    const { data: lastLink } = await admin
      .from("mock_test_questions")
      .select("sort_order")
      .eq("mock_test_id", mockTestId)
      .order("sort_order", { ascending: false })
      .limit(1);

    let nextOrder = lastLink && lastLink[0] ? Number(lastLink[0].sort_order) + 1 : 1;
    const links = insertedQuestions.map((q, idx) => ({
      mock_test_id: mockTestId,
      question_id: q.id,
      section_name: mcqRows[idx]?.section_name?.trim() || defaultSectionName || "General Awareness",
      sort_order: nextOrder++,
    }));

    const { error: linkErr } = await admin.from("mock_test_questions").insert(links);
    if (linkErr) {
      return NextResponse.json({ error: linkErr.message }, { status: 500 });
    }
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "bulk_upload",
    entity: targetType === "mock" && mockTestId ? "mock_test_questions" : "questions",
    entityId: mockTestId || undefined,
    details: { count: insertedQuestions.length },
  });

  return NextResponse.json({ ok: true, imported: insertedQuestions.length });
}
