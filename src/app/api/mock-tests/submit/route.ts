import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_QUESTIONS } from "@/lib/demo-data";

const SubmitMockSchema = z.object({
  mockTestId: z.string(),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
  startedAt: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = SubmitMockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid mock submission" }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
    // Demo scoring calculation
    let correct = 0;
    let wrong = 0;
    for (const q of DEMO_QUESTIONS) {
      const sel = parsed.data.answers[q.id];
      if (sel !== undefined) {
        if (sel === q.correct_index) correct++;
        else wrong++;
      }
    }
    const score = Math.max(0, correct * 2 - wrong * 0.5);
    return NextResponse.json({
      attemptId: "demo-attempt-1",
      score,
      correct,
      wrong,
      certificateCode: score >= DEMO_QUESTIONS.length * 2 * 0.6 ? "IKA-2026-DEMO" : null,
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: mockTest } = await admin
    .from("mock_tests")
    .select("*")
    .eq("id", parsed.data.mockTestId)
    .single();

  if (!mockTest) {
    return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
  }

  const { data: mtQuestions } = await admin
    .from("mock_test_questions")
    .select("section_name, questions(id, correct_index)")
    .eq("mock_test_id", mockTest.id);

  const negMark = Number(mockTest.negative_marking) || 0.5;
  let totalScore = 0;
  let maxScore = 0;
  const sectionScores: Record<string, { score: number; total: number }> = {};

  for (const row of mtQuestions || []) {
    const q = row.questions as unknown as { id: string; correct_index: number } | null;
    if (!q) continue;
    maxScore += 2;
    if (!sectionScores[row.section_name]) {
      sectionScores[row.section_name] = { score: 0, total: 0 };
    }
    sectionScores[row.section_name].total += 2;

    const sel = parsed.data.answers[q.id];
    if (sel !== undefined) {
      if (sel === q.correct_index) {
        totalScore += 2;
        sectionScores[row.section_name].score += 2;
      } else {
        totalScore -= negMark;
        sectionScores[row.section_name].score -= negMark;
      }
    }
  }

  const pct = maxScore > 0 ? Math.max(0, (totalScore / maxScore) * 100) : 0;
  const passed = pct >= Number(mockTest.pass_mark);
  const certEligible = pct >= Number(mockTest.certificate_eligible_mark);

  const { data: attempt } = await admin
    .from("mock_attempts")
    .insert({
      user_id: user.id,
      mock_test_id: mockTest.id,
      answers: parsed.data.answers,
      section_scores: sectionScores,
      total_score: Math.max(0, totalScore),
      passed,
      started_at: parsed.data.startedAt || new Date().toISOString(),
    })
    .select("id")
    .single();

  let certificateCode: string | null = null;
  if (certEligible && attempt) {
    certificateCode = `IKA-2026-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const { data: profile } = await admin
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .single();

    await admin.from("certificates").insert({
      code: certificateCode,
      user_id: user.id,
      mock_attempt_id: attempt.id,
      student_name: profile?.name || "Student",
      test_title: mockTest.title_en,
      score: Math.round(pct * 100) / 100,
    });
  }

  return NextResponse.json({
    attemptId: attempt?.id || "demo-attempt-1",
    score: Math.max(0, totalScore),
    percentage: Math.round(pct),
    passed,
    certificateCode,
  });
}
