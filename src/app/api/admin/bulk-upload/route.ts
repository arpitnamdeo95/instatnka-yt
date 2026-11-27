import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

const BulkUploadSchema = z.object({
  targetType: z.enum(["questions", "flashcards", "mock"]),
  rows: z.array(z.record(z.string(), z.string())).min(1).max(500),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = BulkUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bulk upload payload" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { targetType, rows } = parsed.data;

  if (targetType === "flashcards") {
    const payload = rows.map((r) => ({
      front_en: r.front_en || r.text_en || "",
      front_hi: r.front_hi || r.text_hi || null,
      back_en: r.back_en || "",
      back_hi: r.back_hi || null,
    }));
    const { error } = await admin.from("flashcards").insert(payload);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const payload = rows.map((r) => ({
      text_en: r.text_en || "",
      text_hi: r.text_hi || null,
      options: [
        { en: r.option_a_en || "Option A", hi: r.option_a_hi || "" },
        { en: r.option_b_en || "Option B", hi: r.option_b_hi || "" },
        { en: r.option_c_en || "Option C", hi: r.option_c_hi || "" },
        { en: r.option_d_en || "Option D", hi: r.option_d_hi || "" },
      ],
      correct_index: Number(r.correct_index ?? 0),
      explanation_en: r.explanation_en || "",
      explanation_hi: r.explanation_hi || null,
    }));
    const { error } = await admin.from("questions").insert(payload);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "bulk_upload",
    entity: targetType,
    details: { count: rows.length },
  });

  return NextResponse.json({ ok: true, imported: rows.length });
}
