import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";
import { hasPremiumAccess } from "@/lib/premium-access";

const SubmitMockSchema = z.object({
  mockTestId: pgUuid(),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
  startedAt: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = SubmitMockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid mock submission" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to submit your test" }, { status: 401 });
  }

  if (!(await hasPremiumAccess(user.id))) {
    return NextResponse.json({ error: "Mock tests are a premium feature." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: mockTest } = await admin
    .from("mock_tests")
    .select("*")
    .eq("id", parsed.data.mockTestId)
    .maybeSingle();

  if (!mockTest) {
    return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
  }

  if (!mockTest.published) {
    const { data: profile } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "This mock test is not published" }, { status: 403 });
    }
  }

  const { data: mtQuestions } = await admin
    .from("mock_test_questions")
    .select("section_name, questions(id, correct_index)")
    .eq("mock_test_id", mockTest.id);

  const negMark = Number(mockTest.negative_marking ?? 0.5);
  let totalScore = 0;
  let maxScore = 0;
  const sectionScores: Record<string, { score: number; total: number; correct: number; wrong: number }> = {};
  const validAnswers: Record<string, number> = {};

  for (const row of mtQuestions || []) {
    const q = row.questions as unknown as { id: string; correct_index: number } | null;
    if (!q) continue;
    maxScore += 2;
    const section = row.section_name || "General";
    if (!sectionScores[section]) {
      sectionScores[section] = { score: 0, total: 0, correct: 0, wrong: 0 };
    }
    sectionScores[section].total += 2;

    const sel = parsed.data.answers[q.id];
    if (sel !== undefined) {
      validAnswers[q.id] = sel;
      if (sel === q.correct_index) {
        totalScore += 2;
        sectionScores[section].score += 2;
        sectionScores[section].correct += 1;
      } else {
        totalScore -= negMark;
        sectionScores[section].score -= negMark;
        sectionScores[section].wrong += 1;
      }
    }
  }

  if (maxScore === 0) {
    return NextResponse.json({ error: "This mock test has no questions" }, { status: 400 });
  }

  const finalScore = Math.round(Math.max(0, totalScore) * 100) / 100;
  const pct = Math.max(0, (totalScore / maxScore) * 100);
  const passed = pct >= Number(mockTest.pass_mark ?? 40);
  const certEligible = pct >= Number(mockTest.certificate_eligible_mark ?? 60);

  const startedAtIso =
    parsed.data.startedAt && !Number.isNaN(Date.parse(parsed.data.startedAt))
      ? new Date(parsed.data.startedAt).toISOString()
      : new Date().toISOString();

  const { data: attempt, error: insertErr } = await admin
    .from("mock_attempts")
    .insert({
      user_id: user.id,
      mock_test_id: mockTest.id,
      answers: validAnswers,
      section_scores: sectionScores,
      total_score: finalScore,
      passed,
      started_at: startedAtIso,
    })
    .select("id")
    .single();

  if (insertErr || !attempt) {
    return NextResponse.json(
      { error: insertErr?.message || "Could not save your attempt" },
      { status: 500 }
    );
  }

  let certificateCode: string | null = null;
  if (certEligible) {
    certificateCode = `IKA-2026-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const { data: profile } = await admin
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .maybeSingle();

    const { error: certErr } = await admin.from("certificates").insert({
      code: certificateCode,
      user_id: user.id,
      mock_attempt_id: attempt.id,
      student_name: profile?.name || "Student",
      test_title: mockTest.title_en,
      score: Math.round(pct * 100) / 100,
    });
    if (certErr) certificateCode = null;
  }

  return NextResponse.json({
    attemptId: attempt.id,
    score: finalScore,
    percentage: Math.round(pct),
    passed,
    certificateCode,
  });
}
