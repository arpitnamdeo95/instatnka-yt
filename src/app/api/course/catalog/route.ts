import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchLiveCourse } from "@/lib/queries/course";

export async function GET() {
  const { configured, course } = await fetchLiveCourse();

  let progressMap: Record<
    string,
    { watchedSeconds: number; watchedPercent: number; completed: boolean; lastEbookPage: number }
  > = {};
  let hasPurchased = false;

  if (configured && course) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: purchase } = await supabase
          .from("course_purchases")
          .select("id")
          .eq("user_id", user.id)
          .eq("course_id", course.id)
          .eq("status", "active")
          .limit(1)
          .single();
        hasPurchased = Boolean(purchase);

        const { data: progRows } = await supabase
          .from("part_progress")
          .select("*")
          .eq("user_id", user.id);

        progressMap = Object.fromEntries(
          (progRows || []).map((r) => [
            r.part_id,
            {
              watchedSeconds: r.watched_seconds,
              watchedPercent: r.watched_percent,
              completed: r.completed,
              lastEbookPage: r.last_ebook_page,
            },
          ])
        );
      }
    } catch {
      // ignore unauthenticated lookup errors
    }
  }

  return NextResponse.json({
    configured,
    course,
    hasPurchased,
    progressMap,
  });
}
