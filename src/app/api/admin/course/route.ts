import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveCourse } from "@/lib/queries/course";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const requestedId = req.nextUrl.searchParams.get("courseId");

  const { data: courseRows } = await admin
    .from("courses")
    .select("id, slug, title_en, description_en, price_paise, original_price_paise, published, created_at")
    .order("created_at", { ascending: true });

  const courses = (courseRows || []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title_en,
    subtitle: c.description_en || "",
    priceInr: Math.round((c.price_paise || 0) / 100),
    originalPriceInr: Math.round((c.original_price_paise || 0) / 100),
    published: Boolean(c.published),
  }));

  if (requestedId) {
    const [{ data: cRow }, { data: chRows }, { data: ptRows }] = await Promise.all([
      admin.from("courses").select("*").eq("id", requestedId).maybeSingle(),
      admin.from("chapters").select("*").eq("course_id", requestedId).order("sort_order", { ascending: true }),
      admin.from("parts").select("*").eq("course_id", requestedId).order("sort_order", { ascending: true }),
    ]);

    if (cRow) {
      const chapters = (chRows || []).map((ch) => ({
        id: ch.id,
        title: ch.title_en,
        sortOrder: ch.sort_order,
        parts: (ptRows || [])
          .filter((p) => p.chapter_id === ch.id)
          .map((p) => ({
            id: p.id,
            chapterId: p.chapter_id,
            title: p.title_en,
            videoId: p.video_id || "bunny-video-id",
            durationSeconds: p.duration_seconds || 900,
            ebookPagesCount: p.ebook_pages_count || 0,
            isFreePreview: Boolean(p.is_free_preview),
            sortOrder: p.sort_order,
          })),
      }));

      return NextResponse.json({
        configured: true,
        courses,
        course: {
          id: cRow.id,
          slug: cRow.slug,
          title: cRow.title_en,
          subtitle: cRow.description_en || "",
          priceInr: Math.round((cRow.price_paise || 0) / 100),
          originalPriceInr: Math.round((cRow.original_price_paise || 0) / 100),
          countdownEndAt: cRow.countdown_end_at || null,
          sequentialUnlock: Boolean(cRow.sequential_unlock),
          chapters,
        },
      });
    }
  }

  const { configured, course } = await fetchLiveCourse();
  return NextResponse.json({ configured, course, courses });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const admin = createAdminClient();

  // Reorder chapters or parts (swap sort_order with neighbor)
  if (body.type === "reorder_chapters" && Array.isArray(body.orderedIds)) {
    await Promise.all(
      (body.orderedIds as string[]).map((id, idx) =>
        admin.from("chapters").update({ sort_order: idx + 1 }).eq("id", id)
      )
    );
    await logAdminAction({
      adminId: auth.adminId,
      action: "reorder_chapters",
      entity: "chapters",
      details: { count: body.orderedIds.length },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.type === "reorder_parts" && Array.isArray(body.orderedIds)) {
    await Promise.all(
      (body.orderedIds as string[]).map((id, idx) =>
        admin.from("parts").update({ sort_order: idx + 1 }).eq("id", id)
      )
    );
    await logAdminAction({
      adminId: auth.adminId,
      action: "reorder_parts",
      entity: "parts",
      details: { count: body.orderedIds.length },
    });
    return NextResponse.json({ ok: true });
  }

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

  // Launch a brand-new paid course
  if (body.type === "course") {
    const title = String(body.title || "").trim();
    const subtitle = String(body.subtitle || "").trim();
    const priceInr = Math.max(1, Math.round(Number(body.priceInr || 499)));
    const originalPriceInr = Math.max(priceInr, Math.round(Number(body.originalPriceInr || priceInr * 2)));
    if (title.length < 3) {
      return NextResponse.json({ error: "Please enter a course title (at least 3 letters)." }, { status: 400 });
    }
    const slug = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36)}-${Date.now().toString(36).slice(-4)}`;

    const { data: newCourse, error: cErr } = await admin
      .from("courses")
      .insert({
        slug,
        title_en: title,
        title_ml: title,
        description_en: subtitle || "Focused exam-ready course with HD lessons, notes, flashcards & MCQs.",
        description_ml: subtitle || "Focused exam-ready course with HD lessons, notes, flashcards & MCQs.",
        price_paise: priceInr * 100,
        original_price_paise: originalPriceInr * 100,
        published: true,
        sequential_unlock: false,
      })
      .select("*")
      .single();

    if (cErr || !newCourse) {
      return NextResponse.json({ error: cErr?.message || "Could not create course." }, { status: 500 });
    }

    // Create default Module 1 so Admin can immediately add lessons
    await admin.from("chapters").insert({
      course_id: newCourse.id,
      title_en: "Module 1: Getting Started",
      title_ml: "Module 1: Getting Started",
      sort_order: 1,
      published: true,
    });

    await logAdminAction({
      adminId: auth.adminId,
      action: "create_course",
      entity: "courses",
      entityId: newCourse.id,
      details: { title, priceInr },
    });

    return NextResponse.json({ course: newCourse }, { status: 201 });
  }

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
  const table =
    type === "course"
      ? "courses"
      : type === "chapter"
      ? "chapters"
      : type === "part"
      ? "parts"
      : null;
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
