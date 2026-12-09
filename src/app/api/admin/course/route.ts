import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveCourse } from "@/lib/queries/course";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { configured, course } = await fetchLiveCourse();
  return NextResponse.json({ configured, course });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const admin = createAdminClient();

  // Update a single lesson part
  if (body.type === "part") {
    if (!body.partId) {
      return NextResponse.json({ error: "Missing partId" }, { status: 400 });
    }
    const { error } = await admin
      .from("parts")
      .update({
        title_en: String(body.title || "").trim(),
        title_ml: String(body.title || "").trim(),
        video_id: String(body.videoId || "").trim(),
        duration_seconds: Math.max(60, Math.round(Number(body.durationSeconds || 900))),
        is_free_preview: Boolean(body.isFreePreview),
      })
      .eq("id", body.partId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "update_course_part",
      entity: "parts",
      entityId: body.partId,
      details: { title: body.title, videoId: body.videoId, isFreePreview: body.isFreePreview },
    });

    return NextResponse.json({ ok: true });
  }

  // Update a chapter title
  if (body.type === "chapter") {
    if (!body.chapterId) {
      return NextResponse.json({ error: "Missing chapterId" }, { status: 400 });
    }
    const { error } = await admin
      .from("chapters")
      .update({
        title_en: String(body.title || "").trim(),
        title_ml: String(body.title || "").trim(),
      })
      .eq("id", body.chapterId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "update_course_chapter",
      entity: "chapters",
      entityId: body.chapterId,
      details: { title: body.title },
    });

    return NextResponse.json({ ok: true });
  }

  // Default: update course settings
  const { courseId, title, subtitle, priceInr, originalPriceInr, countdownEndAt, sequentialUnlock } = body;

  if (!courseId) {
    return NextResponse.json({ error: "Missing courseId" }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {
    price_paise: Math.max(100, Math.round(Number(priceInr) * 100)),
    original_price_paise: Math.max(100, Math.round(Number(originalPriceInr) * 100)),
    countdown_end_at: countdownEndAt || null,
    sequential_unlock: Boolean(sequentialUnlock),
    updated_at: new Date().toISOString(),
  };

  if (typeof title === "string" && title.trim()) {
    updatePayload.title_en = title.trim();
    updatePayload.title_ml = title.trim();
  }
  if (typeof subtitle === "string" && subtitle.trim()) {
    updatePayload.description_en = subtitle.trim();
    updatePayload.description_ml = subtitle.trim();
  }

  const { error } = await admin.from("courses").update(updatePayload).eq("id", courseId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "update_course_pricing",
    entity: "courses",
    entityId: courseId,
    details: { priceInr, originalPriceInr, sequentialUnlock },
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

    await logAdminAction({
      adminId: auth.adminId,
      action: "create_chapter",
      entity: "chapters",
      entityId: data.id,
      details: { title: body.title },
    });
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
        video_id: body.videoId || "bunny-video-id",
        duration_seconds: Number(body.durationSeconds || 900),
        is_free_preview: Boolean(body.isFreePreview),
        sort_order: Number(body.sortOrder || 1),
        published: true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminAction({
      adminId: auth.adminId,
      action: "create_part",
      entity: "parts",
      entityId: data.id,
      details: { title: body.title, videoId: body.videoId },
    });
    return NextResponse.json({ part: data });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const type = req.nextUrl.searchParams.get("type");
  const id = req.nextUrl.searchParams.get("id");
  if (!type || !id) {
    return NextResponse.json({ error: "Missing type or id" }, { status: 400 });
  }

  const admin = createAdminClient();
  const table = type === "chapter" ? "chapters" : type === "part" ? "parts" : null;
  if (!table) return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  const { error } = await admin.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAction({
    adminId: auth.adminId,
    action: `delete_${type}`,
    entity: table,
    entityId: id,
    details: {},
  });

  return NextResponse.json({ ok: true });
}
