import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";

function normalizeOptions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "en" in item) {
      return String((item as { en?: unknown }).en ?? "");
    }
    return "";
  });
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!pgUuid().safeParse(attemptId).success) {
    return NextResponse.json({ error: "Invalid attempt ID" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: attempt } = await admin
    .from("mock_attempts")
    .select("*")
    .eq("id", attemptId)
    .maybeSingle();

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  if (attempt.user_id !== user.id) {
    const { data: profile } = await admin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const [{ data: mockTest }, { data: mtQuestions }, { data: cert }] = await Promise.all([
    admin.from("mock_tests").select("*").eq("id", attempt.mock_test_id).maybeSingle(),
    admin
      .from("mock_test_questions")
      .select("section_name, sort_order, questions(id, text_en, options, correct_index, explanation_en)")
      .eq("mock_test_id", attempt.mock_test_id)
      .order("sort_order", { ascending: true }),
    admin
      .from("certificates")
      .select("code, score, issued_at")
      .eq("mock_attempt_id", attempt.id)
      .maybeSingle(),
  ]);

  const answers = (attempt.answers || {}) as Record<string, number>;
  const negMark = Number(mockTest?.negative_marking ?? 0.5);
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  const review = (mtQuestions || [])
    .map((row, idx) => {
      const q = row.questions as unknown as {
        id: string;
        text_en: string;
        options: unknown;
        correct_index: number;
        explanation_en: string;
      } | null;
      if (!q) return null;

      const selectedIndex = answers[q.id] !== undefined ? Number(answers[q.id]) : null;
      const status =
        selectedIndex === null
          ? "skipped"
          : selectedIndex === q.correct_index
            ? "correct"
            : "wrong";

      if (status === "correct") correctCount++;
      else if (status === "wrong") wrongCount++;
      else skippedCount++;

      return {
        number: idx + 1,
        id: q.id,
        section: row.section_name,
        text_en: q.text_en,
        options: normalizeOptions(q.options),
        selectedIndex,
        correctIndex: q.correct_index,
        status,
        explanation_en: q.explanation_en || "",
      };
    })
    .filter(Boolean);

  const maxScore = review.length * 2;
  const totalScore = Number(attempt.total_score || 0);
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      mockTestId: attempt.mock_test_id,
      testTitle: mockTest?.title_en || "Mock Test",
      totalScore,
      maxScore,
      percentage,
      passed: Boolean(attempt.passed),
      negativeMarking: negMark,
      negativeDeducted: Math.round(wrongCount * negMark * 100) / 100,
      correctCount,
      wrongCount,
      skippedCount,
      sectionScores: attempt.section_scores || {},
      submittedAt: attempt.submitted_at,
      certificateCode: cert?.code || null,
    },
    review,
  });
}
