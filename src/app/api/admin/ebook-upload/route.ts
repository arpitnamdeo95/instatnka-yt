import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const formData = await req.formData();
    const partId = String(formData.get("partId") || "");
    const courseId = String(formData.get("courseId") || "");
    const pageNumber = Number(formData.get("pageNumber") || 1);
    const file = formData.get("file") as File | null;

    if (!partId || !courseId || !file) {
      return NextResponse.json({ error: "Missing partId, courseId, or file" }, { status: 400 });
    }

    const admin = createAdminClient();
    const storagePath = `${courseId}/${partId}/page-${String(pageNumber).padStart(3, "0")}.webp`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await admin.storage
      .from("ebooks")
      .upload(storagePath, buffer, {
        contentType: "image/webp",
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 });
    }

    await admin.from("ebook_pages").upsert(
      {
        course_id: courseId,
        part_id: partId,
        page_number: pageNumber,
        storage_path: storagePath,
      },
      { onConflict: "id" }
    );

    return NextResponse.json({ ok: true, storagePath });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
