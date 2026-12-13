import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";

const CreateContentSchema = z.object({
  slug: z.string().min(3).max(120),
  title_en: z.string().min(2).max(200),
  title_hi: z.string().max(200).optional(),
  youtube_id: z.string().min(3).max(40),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  topic_id: pgUuid().optional(),
  published: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = CreateContentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid content payload" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("content_items")
    .insert({
      ...parsed.data,
      title_hi: parsed.data.title_hi || parsed.data.title_en,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to create content" }, { status: 500 });
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "create_content",
    entity: "content_items",
    entityId: data.id,
    details: { slug: data.slug },
  });

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await req.json();
  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const admin = createAdminClient();
  await admin.from("content_items").delete().eq("id", id);

  await logAdminAction({
    adminId: auth.adminId,
    action: "delete_content",
    entity: "content_items",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
