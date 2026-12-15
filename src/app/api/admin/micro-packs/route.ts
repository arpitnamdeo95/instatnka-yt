import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_MICRO_PACKS,
  MICRO_PACKS_SETTINGS_KEY,
  type MicroTopicPack,
} from "@/lib/micro-packs";

const SlideSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  bullets: z.array(z.string()).default([]),
  narrationScript: z.string().default(""),
  narrationScriptHi: z.string().optional(),
  visualType: z.enum(["indus-map", "image", "concept-card"]).default("concept-card"),
  visualImageUrl: z.string().optional(),
  visualHighlightKey: z.string().optional(),
  visualCaption: z.string().optional(),
  audioUrl: z.string().optional(),
});

const FlashcardSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  memoryTrick: z.string().optional(),
  tag: z.string().optional(),
  visualImageUrl: z.string().optional(),
  visualHighlightKey: z.string().optional(),
});

const WordRainSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
  hint: z.string().optional(),
});

const QuizSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().optional(),
});

const PackSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  breadcrumb: z.string().default(""),
  title: z.string().min(2),
  subject: z.string().default("General Knowledge"),
  estimatedMinutes: z.number().int().min(1).max(120).default(10),
  accentColor: z.string().default("#EC135F"),
  published: z.boolean().default(true),
  isFreePreview: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  footnote: z.string().optional(),
  slides: z.array(SlideSchema).default([]),
  flashcards: z.array(FlashcardSchema).default([]),
  wordRain: z.array(WordRainSchema).default([]),
  quiz: z.array(QuizSchema).default([]),
});

const SavePacksSchema = z.object({
  packs: z.array(PackSchema),
});

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("site_settings")
    .select("value")
    .eq("key", MICRO_PACKS_SETTINGS_KEY)
    .maybeSingle();

  const stored = Array.isArray(data?.value) ? (data.value as MicroTopicPack[]) : null;
  const packs = stored && stored.length > 0 ? stored : DEFAULT_MICRO_PACKS;
  return NextResponse.json({ packs, isDefault: !stored });
}

export async function PUT(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = SavePacksSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid micro-topic pack data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { error } = await admin.from("site_settings").upsert(
    {
      key: MICRO_PACKS_SETTINGS_KEY,
      value: parsed.data.packs,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) {
    console.error("PUT /api/admin/micro-packs error:", error);
    return NextResponse.json({ error: "Failed to save micro-topic packs" }, { status: 500 });
  }

  await logAdminAction({
    adminId: guard.adminId,
    action: "update_micro_topic_packs",
    entity: "site_settings",
    entityId: MICRO_PACKS_SETTINGS_KEY,
    details: { count: parsed.data.packs.length },
  });

  return NextResponse.json({ ok: true, count: parsed.data.packs.length });
}
