import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

const MEDIA_BUCKET = "course-media";
const EBOOK_BUCKET = "ebooks";

async function ensureBucket(
  admin: ReturnType<typeof createAdminClient>,
  bucketName: string,
  isPublic: boolean
) {
  const { data: buckets } = await admin.storage.listBuckets();
  if (!buckets?.some((b) => b.name === bucketName)) {
    await admin.storage.createBucket(bucketName, { public: isPublic });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const partId = String(formData.get("partId") || "").trim();
    const kind = String(formData.get("kind") || "video").trim();

    if (!partId) {
      return NextResponse.json({ error: "Missing lesson partId." }, { status: 400 });
    }

    const admin = createAdminClient();

    // 1. MULTI-IMAGE SLIDES UPLOAD (JPG / PNG / WebP exported from Canva / PPT)
    if (kind === "slides") {
      const files = formData.getAll("files").filter((f): f is File => f instanceof File);
      if (files.length === 0) {
        return NextResponse.json({ error: "Please select at least 1 slide image." }, { status: 400 });
      }

      const ALLOWED_IMG_EXT = new Set(["jpg", "jpeg", "png", "webp"]);
      const MAX_IMG_BYTES = 10 * 1024 * 1024; // 10MB per slide image
      for (const file of files) {
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        if (!ALLOWED_IMG_EXT.has(ext)) {
          return NextResponse.json(
            { error: `Unsupported image type ".${ext}". Please upload JPG, PNG, or WebP images.` },
            { status: 400 }
          );
        }
        if (file.size > MAX_IMG_BYTES) {
          return NextResponse.json(
            { error: `Slide "${file.name}" is larger than 10MB. Please compress it first.` },
            { status: 400 }
          );
        }
      }

      await ensureBucket(admin, EBOOK_BUCKET, false);

      let uploadedCount = 0;
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const buf = Buffer.from(await file.arrayBuffer());
        const storagePath = `${partId}/page-${i + 1}.webp`;
        const { error: upErr } = await admin.storage
          .from(EBOOK_BUCKET)
          .upload(storagePath, buf, {
            contentType: file.type || "image/webp",
            upsert: true,
          });
        if (upErr) {
          return NextResponse.json(
            { error: `Failed to upload slide ${i + 1}: ${upErr.message}` },
            { status: 500 }
          );
        }
        uploadedCount++;
      }

      await admin
        .from("parts")
        .update({ ebook_pages_count: uploadedCount })
        .eq("id", partId);

      await logAdminAction({
        adminId: auth.adminId,
        action: "upload_slide_images",
        entity: "parts",
        entityId: partId,
        details: { pagesUploaded: uploadedCount },
      });

      return NextResponse.json({ ok: true, pagesUploaded: uploadedCount });
    }

    // 2. DIRECT VIDEO OR AUDIO FILE UPLOAD (MP4 / WebM / MP3 / M4A)
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please choose a video or audio file." }, { status: 400 });
    }

    const ext = (file.name.split(".").pop() || (kind === "audio" ? "mp3" : "mp4")).toLowerCase();
    const ALLOWED_MEDIA_EXT = new Set(["mp4", "webm", "mp3", "m4a", "wav", "ogg", "aac"]);
    const MAX_MEDIA_BYTES = 50 * 1024 * 1024; // 50MB direct upload limit
    if (!ALLOWED_MEDIA_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type ".${ext}". Use MP4, WebM, MP3, M4A, or WAV.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_MEDIA_BYTES) {
      return NextResponse.json(
        {
          error:
            "File is larger than 50MB. For large videos, upload to Unlisted YouTube or Google Drive and paste the link instead.",
        },
        { status: 400 }
      );
    }

    await ensureBucket(admin, MEDIA_BUCKET, true);

    const safeName = `${Date.now()}.${ext}`;
    const storagePath = `${partId}/${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await admin.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || (kind === "audio" ? "audio/mpeg" : "video/mp4"),
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

    const { error: dbErr } = await admin
      .from("parts")
      .update({ video_id: publicUrl })
      .eq("id", partId);

    if (dbErr) {
      return NextResponse.json(
        { error: `Uploaded file, but could not save to lesson: ${dbErr.message}` },
        { status: 500 }
      );
    }

    await logAdminAction({
      adminId: auth.adminId,
      action: kind === "audio" ? "upload_lesson_audio" : "upload_lesson_video",
      entity: "parts",
      entityId: partId,
      details: { fileName: file.name, sizeBytes: file.size, publicUrl },
    });

    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
