import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";

const CreateMockSchema = z.object({
  action: z.literal("create_mock_test"),
  title_en: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  duration_min: z.coerce.number().int().min(1).max(360).default(30),
  sections: z.array(z.string().trim().min(1).max(80)).min(1).max(20).default(["General Awareness"]),
  negative_marking: z.coerce.number().min(0).max(5).default(0.5),
  pass_mark: z.coerce.number().min(0).max(100).default(40),
  certificate_eligible_mark: z.coerce.number().min(0).max(100).default(60),
  published: z.boolean().default(false),
});

const UpdateMockSchema = z.object({
  action: z.literal("update_mock_test"),
  id: pgUuid(),
  title_en: z.string().trim().min(3).max(200).optional(),
  duration_min: z.coerce.number().int().min(1).max(360).optional(),
  sections: z.array(z.string().trim().min(1).max(80)).min(1).max(20).optional(),
  negative_marking: z.coerce.number().min(0).max(5).optional(),
  pass_mark: z.coerce.number().min(0).max(100).optional(),
  certificate_eligible_mark: z.coerce.number().min(0).max(100).optional(),
  published: z.boolean().optional(),
});

const DeleteMockSchema = z.object({
  action: z.literal("delete_mock_test"),
  id: pgUuid(),
});

const AddQuestionSchema = z.object({
  action: z.literal("add_question"),
  mock_test_id: pgUuid(),
  section_name: z.string().trim().min(1).max(80),
  text_en: z.string().trim().min(3, "Question text is required").max(2000),
  options: z.array(z.string().trim().min(1, "All 4 options are required").max(500)).length(4),
  correct_index: z.coerce.number().int().min(0).max(3),
  explanation_en: z.string().trim().max(2000).default(""),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
});

const UpdateQuestionSchema = z.object({
  action: z.literal("update_question"),
  mock_test_id: pgUuid(),
  question_id: pgUuid(),
  section_name: z.string().trim().min(1).max(80).optional(),
  text_en: z.string().trim().min(3).max(2000),
  options: z.array(z.string().trim().min(1).max(500)).length(4),
  correct_index: z.coerce.number().int().min(0).max(3),
  explanation_en: z.string().trim().max(2000).default(""),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
});

const RemoveQuestionSchema = z.object({
  action: z.literal("remove_question"),
  mock_test_id: pgUuid(),
  question_id: pgUuid(),
});

const AttachExistingQuestionSchema = z.object({
  action: z.literal("attach_existing_question"),
  mock_test_id: pgUuid(),
  question_id: pgUuid(),
  section_name: z.string().trim().min(1).max(80),
});

const ReorderQuestionsSchema = z.object({
  action: z.literal("reorder_questions"),
  mock_test_id: pgUuid(),
  ordered_question_ids: z.array(pgUuid()).min(1),
});

const PostSchema = z.discriminatedUnion("action", [
  CreateMockSchema,
  UpdateMockSchema,
  DeleteMockSchema,
  AddQuestionSchema,
  UpdateQuestionSchema,
  RemoveQuestionSchema,
  AttachExistingQuestionSchema,
  ReorderQuestionsSchema,
]);

function normalizeOptions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return ["", "", "", ""];
  return raw.slice(0, 4).map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "en" in item) {
      return String((item as { en?: unknown }).en ?? "");
    }
    return "";
  });
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const mockTestId = req.nextUrl.searchParams.get("mockTestId");

  const [{ data: tests, error: testsErr }, { data: links }, { data: attempts }] = await Promise.all([
    admin.from("mock_tests").select("*").order("created_at", { ascending: false }),
    admin.from("mock_test_questions").select("mock_test_id, question_id"),
    admin.from("mock_attempts").select("mock_test_id"),
  ]);

  if (testsErr) {
    return NextResponse.json({ error: testsErr.message }, { status: 500 });
  }

  const questionCounts: Record<string, number> = {};
  for (const row of links || []) {
    questionCounts[row.mock_test_id] = (questionCounts[row.mock_test_id] || 0) + 1;
  }

  const attemptCounts: Record<string, number> = {};
  for (const row of attempts || []) {
    attemptCounts[row.mock_test_id] = (attemptCounts[row.mock_test_id] || 0) + 1;
  }

  const mockTests = (tests || []).map((t) => ({
    id: t.id,
    title_en: t.title_en,
    duration_min: Number(t.duration_min) || 30,
    sections: Array.isArray(t.sections) && t.sections.length > 0 ? t.sections.map(String) : ["General Awareness"],
    negative_marking: Number(t.negative_marking ?? 0.5),
    pass_mark: Number(t.pass_mark ?? 40),
    certificate_eligible_mark: Number(t.certificate_eligible_mark ?? 60),
    published: Boolean(t.published),
    created_at: t.created_at,
    question_count: questionCounts[t.id] || 0,
    attempt_count: attemptCounts[t.id] || 0,
  }));

  if (!mockTestId) {
    return NextResponse.json({ mockTests });
  }

  const [{ data: mtQuestions, error: qErr }, { data: bankRows }] = await Promise.all([
    admin
      .from("mock_test_questions")
      .select("id, section_name, sort_order, question_id, questions(id, text_en, options, correct_index, explanation_en, difficulty)")
      .eq("mock_test_id", mockTestId)
      .order("sort_order", { ascending: true }),
    admin
      .from("questions")
      .select("id, text_en, options, correct_index, explanation_en, difficulty")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (qErr) {
    return NextResponse.json({ error: qErr.message }, { status: 500 });
  }

  const attachedIds = new Set<string>();
  const questions = (mtQuestions || [])
    .map((row) => {
      const q = row.questions as unknown as {
        id: string;
        text_en: string;
        options: unknown;
        correct_index: number;
        explanation_en: string;
        difficulty: string;
      } | null;
      if (!q) return null;
      attachedIds.add(q.id);
      return {
        link_id: row.id,
        question_id: q.id,
        section_name: row.section_name,
        sort_order: row.sort_order,
        text_en: q.text_en,
        options: normalizeOptions(q.options),
        correct_index: q.correct_index,
        explanation_en: q.explanation_en || "",
        difficulty: (q.difficulty as "easy" | "medium" | "hard") || "medium",
      };
    })
    .filter(Boolean);

  const availableBank = (bankRows || [])
    .filter((q) => !attachedIds.has(q.id))
    .map((q) => ({
      question_id: q.id,
      text_en: q.text_en,
      options: normalizeOptions(q.options),
      correct_index: q.correct_index,
      explanation_en: q.explanation_en || "",
      difficulty: q.difficulty || "medium",
    }));

  return NextResponse.json({ mockTests, questions, availableBank });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json().catch(() => null);
  const parsed = PostSchema.safeParse(body);
  if (!parsed.success) {
    const firstErr = parsed.error.issues[0]?.message || "Invalid request payload";
    return NextResponse.json({ error: firstErr }, { status: 400 });
  }

  const admin = createAdminClient();
  const data = parsed.data;

  if (data.action === "create_mock_test") {
    const { data: created, error } = await admin
      .from("mock_tests")
      .insert({
        title_en: data.title_en,
        duration_min: data.duration_min,
        sections: data.sections,
        negative_marking: data.negative_marking,
        pass_mark: data.pass_mark,
        certificate_eligible_mark: data.certificate_eligible_mark,
        published: data.published,
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json({ error: error?.message || "Failed to create mock test" }, { status: 500 });
    }

    await logAdminAction({ adminId: auth.adminId, action: "create_mock_test", entity: "mock_tests", entityId: created.id, details: {
      title_en: data.title_en,
    } });

    return NextResponse.json({ ok: true, mockTest: created });
  }

  if (data.action === "update_mock_test") {
    const updates: Record<string, unknown> = {};
    if (data.title_en !== undefined) updates.title_en = data.title_en;
    if (data.duration_min !== undefined) updates.duration_min = data.duration_min;
    if (data.sections !== undefined) updates.sections = data.sections;
    if (data.negative_marking !== undefined) updates.negative_marking = data.negative_marking;
    if (data.pass_mark !== undefined) updates.pass_mark = data.pass_mark;
    if (data.certificate_eligible_mark !== undefined) {
      updates.certificate_eligible_mark = data.certificate_eligible_mark;
    }
    if (data.published !== undefined) updates.published = data.published;

    const { data: updated, error } = await admin
      .from("mock_tests")
      .update(updates)
      .eq("id", data.id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json({ error: error?.message || "Failed to update mock test" }, { status: 500 });
    }

    await logAdminAction({ adminId: auth.adminId, action: "update_mock_test", entity: "mock_tests", entityId: data.id, details: updates });
    return NextResponse.json({ ok: true, mockTest: updated });
  }

  if (data.action === "delete_mock_test") {
    const { error } = await admin.from("mock_tests").delete().eq("id", data.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAdminAction({ adminId: auth.adminId, action: "delete_mock_test", entity: "mock_tests", entityId: data.id });
    return NextResponse.json({ ok: true });
  }

  if (data.action === "add_question") {
    const formattedOptions = data.options.map((text) => ({ en: text }));
    const { data: createdQ, error: qErr } = await admin
      .from("questions")
      .insert({
        text_en: data.text_en,
        options: formattedOptions,
        correct_index: data.correct_index,
        explanation_en: data.explanation_en || "Review the concept carefully for exam accuracy.",
        difficulty: data.difficulty,
      })
      .select("id")
      .single();

    if (qErr || !createdQ) {
      return NextResponse.json({ error: qErr?.message || "Failed to save question" }, { status: 500 });
    }

    const { data: existingLinks } = await admin
      .from("mock_test_questions")
      .select("sort_order")
      .eq("mock_test_id", data.mock_test_id)
      .order("sort_order", { ascending: false })
      .limit(1);

    const nextOrder = existingLinks && existingLinks[0] ? Number(existingLinks[0].sort_order) + 1 : 1;

    const { error: linkErr } = await admin.from("mock_test_questions").insert({
      mock_test_id: data.mock_test_id,
      question_id: createdQ.id,
      section_name: data.section_name,
      sort_order: nextOrder,
    });

    if (linkErr) {
      return NextResponse.json({ error: linkErr.message }, { status: 500 });
    }

    await logAdminAction({ adminId: auth.adminId, action: "add_mock_question", entity: "mock_test_questions", entityId: createdQ.id, details: {
      mock_test_id: data.mock_test_id,
      section_name: data.section_name,
    } });

    return NextResponse.json({ ok: true, questionId: createdQ.id });
  }

  if (data.action === "update_question") {
    const formattedOptions = data.options.map((text) => ({ en: text }));
    const { error: qErr } = await admin
      .from("questions")
      .update({
        text_en: data.text_en,
        options: formattedOptions,
        correct_index: data.correct_index,
        explanation_en: data.explanation_en || "Review the concept carefully for exam accuracy.",
        difficulty: data.difficulty,
      })
      .eq("id", data.question_id);

    if (qErr) {
      return NextResponse.json({ error: qErr.message }, { status: 500 });
    }

    if (data.section_name) {
      await admin
        .from("mock_test_questions")
        .update({ section_name: data.section_name })
        .eq("mock_test_id", data.mock_test_id)
        .eq("question_id", data.question_id);
    }

    await logAdminAction({ adminId: auth.adminId, action: "update_mock_question", entity: "questions", entityId: data.question_id });
    return NextResponse.json({ ok: true });
  }

  if (data.action === "remove_question") {
    const { error } = await admin
      .from("mock_test_questions")
      .delete()
      .eq("mock_test_id", data.mock_test_id)
      .eq("question_id", data.question_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAdminAction({ adminId: auth.adminId, action: "remove_mock_question", entity: "mock_test_questions", entityId: data.question_id, details: {
      mock_test_id: data.mock_test_id,
    } });
    return NextResponse.json({ ok: true });
  }

  if (data.action === "attach_existing_question") {
    const { data: existingLinks } = await admin
      .from("mock_test_questions")
      .select("sort_order")
      .eq("mock_test_id", data.mock_test_id)
      .order("sort_order", { ascending: false })
      .limit(1);

    const nextOrder = existingLinks && existingLinks[0] ? Number(existingLinks[0].sort_order) + 1 : 1;

    const { error } = await admin.from("mock_test_questions").upsert(
      {
        mock_test_id: data.mock_test_id,
        question_id: data.question_id,
        section_name: data.section_name,
        sort_order: nextOrder,
      },
      { onConflict: "mock_test_id,question_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  if (data.action === "reorder_questions") {
    await Promise.all(
      data.ordered_question_ids.map((qId, index) =>
        admin
          .from("mock_test_questions")
          .update({ sort_order: index + 1 })
          .eq("mock_test_id", data.mock_test_id)
          .eq("question_id", qId)
      )
    );

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
