import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanNarrationText } from "@/lib/narration-clean";

const MEDIA_BUCKET = "course-media";

const ALLOWED_VOICES = new Set([
  "en-IN-NeerjaNeural",
  "en-IN-PrabhatNeural",
  "en-IN-NeerjaExpressiveNeural",
]);

async function synthesizeMp3Buffer(text: string, voice: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);

  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    audioStream.on("data", (chunk: Buffer | Uint8Array) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    audioStream.on("end", () => resolve());
    audioStream.on("error", (err: Error) => reject(err));
  });

  return Buffer.concat(chunks);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    const voice =
      typeof body.voice === "string" && ALLOWED_VOICES.has(body.voice)
        ? body.voice
        : "en-IN-NeerjaNeural";
    const packSlug = String(body.packSlug || "pack")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .slice(0, 60);
    const slideId = String(body.slideId || Date.now().toString(36))
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .slice(0, 40);

    const cleaned = cleanNarrationText(rawText);
    if (cleaned.length < 5) {
      return NextResponse.json(
        { error: "Please enter a narration script (at least 5 characters) first." },
        { status: 400 }
      );
    }

    const mp3Buffer = await synthesizeMp3Buffer(cleaned.slice(0, 2000), voice);
    if (!mp3Buffer || mp3Buffer.length < 100) {
      return NextResponse.json(
        { error: "Neural voice service returned empty audio. Please try again." },
        { status: 502 }
      );
    }

    const admin = createAdminClient();
    const { data: buckets } = await admin.storage.listBuckets();
    if (!buckets?.some((b) => b.name === MEDIA_BUCKET)) {
      await admin.storage.createBucket(MEDIA_BUCKET, { public: true });
    }

    const voiceTag = voice.includes("Prabhat") ? "prabhat" : "neerja";
    const storagePath = `packs-audio/${packSlug}/${slideId}-${voiceTag}.mp3`;

    const { error: uploadErr } = await admin.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, mp3Buffer, {
        contentType: "audio/mpeg",
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Could not save audio to storage: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

    // Append cache-busting timestamp so updated narration plays immediately
    const audioUrl = `${publicUrl}?v=${Date.now()}`;

    await logAdminAction({
      adminId: auth.adminId,
      action: "generate_neural_tts",
      entity: "micro_packs",
      entityId: `${packSlug}/${slideId}`,
      details: { voice, bytes: mp3Buffer.length },
    });

    return NextResponse.json({
      ok: true,
      audioUrl,
      voice,
      bytes: mp3Buffer.length,
    });
  } catch (err) {
    console.error("POST /api/admin/tts error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not generate neural voice MP3.",
      },
      { status: 500 }
    );
  }
}
