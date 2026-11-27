import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { calculateNextStreak, getIstDateString } from "@/lib/ist";

const DailySubmitSchema = z.object({
  score: z.number().int().min(0),
  total: z.number().int().min(1),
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
  const parsed = DailySubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const todayIst = getIstDateString();
  const { data: streakRow } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", user.id)
    .single();

  const next = calculateNextStreak(
    streakRow?.current_streak ?? 0,
    streakRow?.longest_streak ?? 0,
    streakRow?.last_activity_date ?? null,
    todayIst
  );

  await supabase.from("streaks").upsert({
    user_id: user.id,
    current_streak: next.current,
    longest_streak: next.longest,
    last_activity_date: next.lastActivityDate,
    updated_at: new Date().toISOString(),
  });

  return NextResponse.json({
    ok: true,
    streak: next.current,
    longestStreak: next.longest,
  });
}
