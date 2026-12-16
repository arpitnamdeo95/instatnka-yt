import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMicroGkAdminAuthenticated } from "@/lib/microgk-admin-auth";
import {
  importCsvRowsToDb,
  listAdminModulesAndQuestions,
} from "@/lib/microgk-db";

const RowSchema = z.object({
  category_slug: z.string().min(1),
  category_title: z.string().min(1),
  module_slug: z.string().min(1),
  module_title: z.string().min(1),
  period_label: z.string().optional(),
  is_free_sample: z.boolean().optional(),
  is_addon_top500: z.boolean().optional(),
  question_text: z.string().min(3),
  recall_prompt: z.string().optional(),
  option_a: z.string().min(1),
  option_b: z.string().min(1),
  option_c: z.string().min(1),
  option_d: z.string().min(1),
  correct_option: z.enum(["A", "B", "C", "D"]),
  fact_1: z.string().optional(),
  fact_2: z.string().optional(),
  fact_3: z.string().optional(),
  confusion_note: z.string().optional(),
  image_url: z.string().optional(),
  source_url: z.string().optional(),
  fact_checked_date: z.string().optional(),
  language: z.enum(["en", "ml"]).optional(),
});

const ImportPayloadSchema = z.object({
  rows: z.array(RowSchema).min(1).max(500),
});

const PublishSchema = z.object({
  target: z.enum(["module", "question"]),
  id: z.string().min(1),
  published: z.boolean(),
});

export async function GET() {
  if (!(await isMicroGkAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await listAdminModulesAndQuestions();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  if (!(await isMicroGkAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = ImportPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid CSV rows", issues: parsed.error.issues.slice(0, 5) },
        { status: 400 }
      );
    }
    const result = await importCsvRowsToDb(parsed.data.rows);
    if (result.error) {
      return NextResponse.json(result, { status: 500 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isMicroGkAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = PublishSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const supabase = createAdminClient();
    const table = parsed.data.target === "module" ? "mgk_modules" : "mgk_questions";
    const { error } = await supabase
      .from(table)
      .update({ published: parsed.data.published })
      .eq("id", parsed.data.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database update failed" },
      { status: 500 }
    );
  }
}
