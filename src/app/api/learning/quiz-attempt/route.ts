import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { pgUuid } from "@/lib/validation";

const QuizAttemptSchema = z.object({
  contentId: pgUuid().optional(),
  answers: z.array(
    z.object({
      questionId: pgUuid(),
      selectedIndex: z.number().int().min(0).max(3),
      isCorrect: z.boolean(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = QuizAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid attempt payload" }, { status: 400 });
  }

  const score = parsed.data.answers.filter((a) => a.isCorrect).length;
  const total = parsed.data.answers.length;

  const { data: attempt, error } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: user.id,
      content_id: parsed.data.contentId || null,
      score,
      total,
    })
    .select("id")
    .single();

  if (error || !attempt) {
    return NextResponse.json({ error: "Failed to save attempt" }, { status: 500 });
  }

  await supabase.from("quiz_answers").insert(
    parsed.data.answers.map((a) => ({
      attempt_id: attempt.id,
      question_id: a.questionId,
      selected_index: a.selectedIndex,
      is_correct: a.isCorrect,
    }))
  );

  return NextResponse.json({ attemptId: attempt.id, score, total });
}
