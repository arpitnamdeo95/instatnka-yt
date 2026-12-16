import { createAdminClient } from "@/lib/supabase/admin";
import { microgkConfig } from "@/config/microgk";
import {
  SEED_CATEGORIES,
  SEED_MODULES,
  SEED_QUESTIONS,
  getSeedModuleBySlug,
  getSeedQuestionsForModule,
  type MicroGkCategory,
  type MicroGkLanguage,
  type MicroGkModule,
  type MicroGkQuestion,
  type MicroGkVisualKind,
} from "@/lib/microgk-seed";

function tryAdminClient() {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

function mapModuleRow(row: Record<string, unknown>): MicroGkModule {
  return {
    id: String(row.id),
    categoryId: String(row.category_id),
    slug: String(row.slug),
    title: String(row.title),
    periodLabel: String(row.period_label || "KERALA · 2026"),
    subtitle: String(row.subtitle || ""),
    isFreeSample: Boolean(row.is_free_sample),
    isAddonTop500: Boolean(row.is_addon_top500),
    language: row.language === "ml" ? "ml" : "en",
    sortOrder: Number(row.sort_order || 1),
    published: Boolean(row.published),
  };
}

function mapQuestionRow(row: Record<string, unknown>): MicroGkQuestion {
  const optsRaw = Array.isArray(row.options_json) ? row.options_json : [];
  const options: [string, string, string, string] = [
    String(optsRaw[0] ?? ""),
    String(optsRaw[1] ?? ""),
    String(optsRaw[2] ?? ""),
    String(optsRaw[3] ?? ""),
  ];
  const factsRaw = Array.isArray(row.facts_json) ? row.facts_json : [];
  const correctIdx = Number(row.correct_index ?? 0);
  const clampedIdx = (correctIdx >= 0 && correctIdx <= 3 ? correctIdx : 0) as 0 | 1 | 2 | 3;

  return {
    id: String(row.id),
    moduleId: String(row.module_id),
    periodLabel: String(row.period_label || "KERALA · 2026"),
    questionText: String(row.question_text),
    recallPrompt: row.recall_prompt ? String(row.recall_prompt) : undefined,
    options,
    correctIndex: clampedIdx,
    facts: factsRaw.map((f) => String(f)).slice(0, 3),
    confusionNote: row.confusion_note ? String(row.confusion_note) : undefined,
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    visualKind: row.visual_kind ? (String(row.visual_kind) as MicroGkVisualKind) : undefined,
    imageCaption: row.image_caption ? String(row.image_caption) : undefined,
    sourceUrl: row.source_url ? String(row.source_url) : undefined,
    factCheckedDate: row.fact_checked_date ? String(row.fact_checked_date) : undefined,
    language: row.language === "ml" ? "ml" : "en",
    sortOrder: Number(row.sort_order || 1),
    published: Boolean(row.published),
  };
}

export async function listPublishedModules(): Promise<{
  categories: MicroGkCategory[];
  modules: MicroGkModule[];
  hasTop500Questions: boolean;
  source: "database" | "seed";
}> {
  const supabase = tryAdminClient();
  if (!supabase) {
    return {
      categories: SEED_CATEGORIES,
      modules: SEED_MODULES,
      hasTop500Questions: false,
      source: "seed",
    };
  }

  try {
    const [catRes, modRes] = await Promise.all([
      supabase
        .from("mgk_categories")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("mgk_modules")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (catRes.error || modRes.error || !modRes.data || modRes.data.length === 0) {
      return {
        categories: SEED_CATEGORIES,
        modules: SEED_MODULES,
        hasTop500Questions: false,
        source: "seed",
      };
    }

    const modules = modRes.data.map((r) => mapModuleRow(r as Record<string, unknown>));
    const top500Ids = modules.filter((m) => m.isAddonTop500).map((m) => m.id);
    let hasTop500Questions = false;

    if (top500Ids.length > 0) {
      const { count } = await supabase
        .from("mgk_questions")
        .select("id", { count: "exact", head: true })
        .in("module_id", top500Ids)
        .eq("published", true);
      hasTop500Questions = (count ?? 0) > 0;
    }

    return {
      categories: (catRes.data || []).map((r) => ({
        id: String(r.id),
        slug: String(r.slug),
        title: String(r.title),
        language: r.language === "ml" ? "ml" : "en",
        sortOrder: Number(r.sort_order || 1),
        published: Boolean(r.published),
      })),
      modules,
      hasTop500Questions,
      source: "database",
    };
  } catch {
    return {
      categories: SEED_CATEGORIES,
      modules: SEED_MODULES,
      hasTop500Questions: false,
      source: "seed",
    };
  }
}

/**
 * STRICT ENTITLEMENT ENFORCEMENT:
 * Paid module questions and answers NEVER leave the server unless `hasPaidAccess` is true.
 */
export async function getModuleAndQuestions(
  slug: string,
  hasPaidAccess: boolean
): Promise<{
  module: MicroGkModule | null;
  questions: MicroGkQuestion[];
  locked: boolean;
}> {
  const supabase = tryAdminClient();
  if (!supabase) {
    const mod = getSeedModuleBySlug(slug);
    if (!mod) return { module: null, questions: [], locked: false };
    if (!mod.isFreeSample && !hasPaidAccess) {
      return { module: mod, questions: [], locked: true };
    }
    const qs = getSeedQuestionsForModule(mod.id);
    return {
      module: mod,
      questions: hasPaidAccess ? qs : qs.slice(0, microgkConfig.freeQuestionLimit),
      locked: false,
    };
  }

  try {
    const { data: modRow, error: modErr } = await supabase
      .from("mgk_modules")
      .select("*")
      .eq("slug", slug.trim().toLowerCase())
      .eq("published", true)
      .maybeSingle();

    if (modErr || !modRow) {
      const fallbackMod = getSeedModuleBySlug(slug);
      if (!fallbackMod) return { module: null, questions: [], locked: false };
      if (!fallbackMod.isFreeSample && !hasPaidAccess) {
        return { module: fallbackMod, questions: [], locked: true };
      }
      const qs = getSeedQuestionsForModule(fallbackMod.id);
      return {
        module: fallbackMod,
        questions: hasPaidAccess ? qs : qs.slice(0, microgkConfig.freeQuestionLimit),
        locked: false,
      };
    }

    const mod = mapModuleRow(modRow as Record<string, unknown>);
    if (!mod.isFreeSample && !hasPaidAccess) {
      return { module: mod, questions: [], locked: true };
    }

    let query = supabase
      .from("mgk_questions")
      .select("*")
      .eq("module_id", mod.id)
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (!hasPaidAccess) {
      query = query.limit(microgkConfig.freeQuestionLimit);
    }

    const { data: qRows } = await query;
    const questions = (qRows || []).map((r) => mapQuestionRow(r as Record<string, unknown>));

    return { module: mod, questions, locked: false };
  } catch {
    const fallbackMod = getSeedModuleBySlug(slug);
    if (!fallbackMod) return { module: null, questions: [], locked: false };
    if (!fallbackMod.isFreeSample && !hasPaidAccess) {
      return { module: fallbackMod, questions: [], locked: true };
    }
    return {
      module: fallbackMod,
      questions: getSeedQuestionsForModule(fallbackMod.id).slice(
        0,
        microgkConfig.freeQuestionLimit
      ),
      locked: false,
    };
  }
}

export async function upsertGuestAttemptServer(input: {
  anonId: string;
  questionId: string;
  selectedOption?: number;
  isCorrect?: boolean;
  recallStatus?: "knew" | "missed";
  utm?: Record<string, string>;
}): Promise<{ saved: boolean; nextRevisionAt: string }> {
  const days =
    input.recallStatus === "knew" || input.isCorrect
      ? microgkConfig.revisionDays[0]
      : 1;
  const nextRevisionAt = new Date(
    Date.now() + days * 24 * 60 * 60 * 1000
  ).toISOString();

  const supabase = tryAdminClient();
  if (!supabase) return { saved: false, nextRevisionAt };

  try {
    await supabase.from("mgk_guests").upsert(
      {
        anon_id: input.anonId,
        utm_source: input.utm?.utm_source || null,
        utm_medium: input.utm?.utm_medium || null,
        utm_campaign: input.utm?.utm_campaign || null,
        utm_content: input.utm?.utm_content || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "anon_id" }
    );

    const { data: existing } = await supabase
      .from("mgk_attempts")
      .select("revision_stage")
      .eq("anon_id", input.anonId)
      .eq("question_id", input.questionId)
      .maybeSingle();

    const prevStage = Number(existing?.revision_stage ?? 0);
    const nextStage =
      input.recallStatus === "missed" || input.isCorrect === false
        ? 0
        : prevStage === 0
        ? 1
        : 2;
    const intervalDays =
      nextStage === 0 ? microgkConfig.revisionDays[0] : microgkConfig.revisionDays[1];
    const computedNext = new Date(
      Date.now() + intervalDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const { error } = await supabase.from("mgk_attempts").upsert(
      {
        anon_id: input.anonId,
        question_id: input.questionId,
        selected_option: input.selectedOption ?? null,
        is_correct: input.isCorrect ?? null,
        recall_status: input.recallStatus ?? null,
        revision_stage: nextStage,
        next_revision_at: computedNext,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "anon_id,question_id" }
    );

    return { saved: !error, nextRevisionAt: computedNext };
  } catch {
    return { saved: false, nextRevisionAt };
  }
}

export async function getDueRevisionIdsServer(anonId: string): Promise<string[]> {
  const supabase = tryAdminClient();
  if (!supabase || !anonId) return [];

  try {
    const { data, error } = await supabase
      .from("mgk_attempts")
      .select("question_id")
      .eq("anon_id", anonId)
      .lte("next_revision_at", new Date().toISOString())
      .limit(20);

    if (error || !data) return [];
    return data.map((r) => String(r.question_id));
  } catch {
    return [];
  }
}

export interface CsvImportRow {
  category_slug: string;
  category_title: string;
  module_slug: string;
  module_title: string;
  period_label?: string;
  is_free_sample?: boolean;
  is_addon_top500?: boolean;
  question_text: string;
  recall_prompt?: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  fact_1?: string;
  fact_2?: string;
  fact_3?: string;
  confusion_note?: string;
  image_url?: string;
  source_url?: string;
  fact_checked_date?: string;
  language?: MicroGkLanguage;
}

export async function importCsvRowsToDb(rows: CsvImportRow[]): Promise<{
  importedCount: number;
  error?: string;
}> {
  const supabase = tryAdminClient();
  if (!supabase) {
    return {
      importedCount: 0,
      error: "Supabase service role credentials are not configured.",
    };
  }

  let importedCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const lang: MicroGkLanguage = r.language === "ml" ? "ml" : "en";
    const catId = `cat-${r.category_slug}`;
    const modId = `mod-${r.module_slug}`;

    const { error: catErr } = await supabase.from("mgk_categories").upsert(
      {
        id: catId,
        slug: r.category_slug,
        title: r.category_title,
        language: lang,
        published: true,
      },
      { onConflict: "slug" }
    );
    if (catErr) return { importedCount, error: `Row ${i + 1} category error: ${catErr.message}` };

    const { error: modErr } = await supabase.from("mgk_modules").upsert(
      {
        id: modId,
        category_id: catId,
        slug: r.module_slug,
        title: r.module_title,
        period_label: r.period_label || "KERALA · 2026",
        subtitle: r.is_free_sample ? "Free sample" : "Full access module",
        is_free_sample: Boolean(r.is_free_sample),
        is_addon_top500: Boolean(r.is_addon_top500),
        language: lang,
        published: true,
      },
      { onConflict: "slug" }
    );
    if (modErr) return { importedCount, error: `Row ${i + 1} module error: ${modErr.message}` };

    const correctMap: Record<"A" | "B" | "C" | "D", number> = { A: 0, B: 1, C: 2, D: 3 };
    const facts = [r.fact_1, r.fact_2, r.fact_3].filter(
      (f): f is string => Boolean(f && f.trim())
    );
    const qId = `q-${r.module_slug}-${Date.now().toString(36)}-${i}`;

    const { error: qErr } = await supabase.from("mgk_questions").insert({
      id: qId,
      module_id: modId,
      period_label: r.period_label || "KERALA · 2026",
      question_text: r.question_text.trim(),
      recall_prompt: r.recall_prompt?.trim() || null,
      options_json: [r.option_a.trim(), r.option_b.trim(), r.option_c.trim(), r.option_d.trim()],
      correct_index: correctMap[r.correct_option],
      facts_json: facts,
      confusion_note: r.confusion_note?.trim() || null,
      image_url: r.image_url?.trim() || null,
      source_url: r.source_url?.trim() || null,
      fact_checked_date: r.fact_checked_date?.trim() || null,
      language: lang,
      sort_order: i + 1,
      published: true,
    });
    if (qErr) return { importedCount, error: `Row ${i + 1} question error: ${qErr.message}` };
    importedCount++;
  }

  return { importedCount };
}

export async function listAdminModulesAndQuestions() {
  const supabase = tryAdminClient();
  if (!supabase) {
    return {
      source: "seed" as const,
      modules: SEED_MODULES,
      questions: SEED_QUESTIONS,
    };
  }
  try {
    const [modRes, qRes] = await Promise.all([
      supabase.from("mgk_modules").select("*").order("sort_order", { ascending: true }),
      supabase.from("mgk_questions").select("*").order("sort_order", { ascending: true }),
    ]);
    if (modRes.error || qRes.error) {
      return {
        source: "seed" as const,
        modules: SEED_MODULES,
        questions: SEED_QUESTIONS,
      };
    }
    return {
      source: "database" as const,
      modules: (modRes.data || []).map((r) => mapModuleRow(r as Record<string, unknown>)),
      questions: (qRes.data || []).map((r) => mapQuestionRow(r as Record<string, unknown>)),
    };
  } catch {
    return {
      source: "seed" as const,
      modules: SEED_MODULES,
      questions: SEED_QUESTIONS,
    };
  }
}
