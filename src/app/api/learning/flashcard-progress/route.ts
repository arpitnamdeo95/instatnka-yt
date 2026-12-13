import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { scheduleLeitnerReview } from "@/lib/leitner";
import { pgUuid } from "@/lib/validation";

const FlashcardProgressSchema = z.object({
  cardId: pgUuid(),
  currentBox: z.number().int().min(1).max(5),
  knewIt: z.boolean(),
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
  const parsed = FlashcardProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid flashcard progress payload" }, { status: 400 });
  }

  const { box, nextReviewAt } = scheduleLeitnerReview(
    parsed.data.currentBox,
    parsed.data.knewIt
  );

  const { error } = await supabase.from("flashcard_progress").upsert(
    {
      user_id: user.id,
      card_id: parsed.data.cardId,
      box,
      next_review_at: nextReviewAt.toISOString(),
      last_reviewed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,card_id" }
  );

  if (error) {
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, box, nextReviewAt: nextReviewAt.toISOString() });
}
