import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveCourse } from "@/lib/queries/course";

export async function GET() {
  const { configured, course } = await fetchLiveCourse();
  return NextResponse.json({ configured, course });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const { courseId, priceInr, originalPriceInr, countdownEndAt, sequentialUnlock } = body;

  if (!courseId) {
    return NextResponse.json({ error: "Missing courseId" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("courses")
    .update({
      price_paise: Math.max(100, Math.round(Number(priceInr) * 100)),
      original_price_paise: Math.max(100, Math.round(Number(originalPriceInr) * 100)),
      countdown_end_at: countdownEndAt || null,
      sequential_unlock: Boolean(sequentialUnlock),
      updated_at: new Date().toISOString(),
    })
    .eq("id", courseId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "update_course_pricing",
    entity: "courses",
    entityId: courseId,
    details: { priceInr, originalPriceInr },
  });

  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const body = await req.json();
  if (body.type === "chapter") {
    const { data, error } = await admin
      .from("chapters")
      .insert({
        course_id: body.courseId,
        title_en: body.title,
        title_ml: body.title,
        sort_order: Number(body.sortOrder || 1),
        published: true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ chapter: data });
  }

  if (body.type === "part") {
    const { data, error } = await admin
      .from("parts")
      .insert({
        course_id: body.courseId,
        chapter_id: body.chapterId,
        title_en: body.title,
        title_ml: body.title,
        video_id: body.videoId,
        duration_seconds: Number(body.durationSeconds || 900),
        is_free_preview: Boolean(body.isFreePreview),
        sort_order: Number(body.sortOrder || 1),
        published: true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ part: data });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
