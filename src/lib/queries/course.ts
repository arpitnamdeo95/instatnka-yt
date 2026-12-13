import { createAdminClient } from "@/lib/supabase/admin";
import type { SingleCourseData } from "@/lib/course-data";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("your-project") && !url.includes("placeholder"));
}

export async function fetchLiveCourse(courseId?: string): Promise<{
  configured: boolean;
  course: SingleCourseData | null;
}> {
  if (!isSupabaseConfigured()) {
    return { configured: false, course: null };
  }

  try {
    // Use admin client to load published syllabus structure (titles, durations, slide counts)
    // while never exposing locked video_id values to unauthenticated/unpurchased clients.
    const supabase = createAdminClient();
    const baseQuery = supabase.from("courses").select("*").eq("published", true);
    const { data: courseRow } = courseId
      ? await baseQuery.eq("id", courseId).maybeSingle()
      : await baseQuery.order("created_at", { ascending: true }).limit(1).maybeSingle();

    if (!courseRow) {
      return { configured: true, course: null };
    }

    const [{ data: chapters }, { data: parts }, { data: ebookCounts }] = await Promise.all([
      supabase
        .from("chapters")
        .select("*")
        .eq("course_id", courseRow.id)
        .eq("published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("parts")
        .select("*")
        .eq("course_id", courseRow.id)
        .eq("published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("ebook_pages")
        .select("part_id")
        .eq("course_id", courseRow.id),
    ]);

    const pageCountByPart: Record<string, number> = {};
    for (const row of ebookCounts || []) {
      if (row.part_id) {
        pageCountByPart[row.part_id] = (pageCountByPart[row.part_id] || 0) + 1;
      }
    }

    const mappedChapters = (chapters || []).map((ch) => ({
      id: ch.id,
      title: ch.title_en,
      sortOrder: ch.sort_order,
      parts: (parts || [])
        .filter((p) => p.chapter_id === ch.id)
        .map((p) => ({
          id: p.id,
          chapterId: ch.id,
          title: p.title_en,
          durationSeconds: p.duration_seconds,
          isFreePreview: p.is_free_preview,
          sortOrder: p.sort_order,
          videoId: p.is_free_preview ? p.video_id : "",
          ebookPagesCount: pageCountByPart[p.id] || 0,
        })),
    }));

    return {
      configured: true,
      course: {
        id: courseRow.id,
        slug: courseRow.slug,
        title: courseRow.title_en,
        subtitle:
          courseRow.description_en ||
          "Master all of 2026 Current Affairs in crisp 15–20 minute video lessons paired with a slide-style revision e-book.",
        priceInr: Math.round(courseRow.price_paise / 100),
        originalPriceInr: Math.round(courseRow.original_price_paise / 100),
        countdownEndAt: courseRow.countdown_end_at,
        accessDurationMonths: courseRow.access_duration_months,
        sequentialUnlock: courseRow.sequential_unlock,
        chapters: mappedChapters,
      },
    };
  } catch {
    return { configured: true, course: null };
  }
}
