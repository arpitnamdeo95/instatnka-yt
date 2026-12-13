import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { pgUuid } from "@/lib/validation";
import { hasPremiumAccess } from "@/lib/premium-access";

function normalizeOptions(raw: unknown): Array<{ en: string }> {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).map((item) => {
    if (typeof item === "string") return { en: item };
    if (item && typeof item === "object" && "en" in item) {
      return { en: String((item as { en?: unknown }).en ?? "") };
    }
    return { en: "" };
  });
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!pgUuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid mock test ID" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to attempt mock tests" }, { status: 401 });
  }

  if (!(await hasPremiumAccess(user.id))) {
    return NextResponse.json({ error: "Mock tests are a premium feature. Please buy the course to unlock." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: mockTest, error } = await admin
    .from("mock_tests")
    .select("id, title_en, duration_min, sections, negative_marking, pass_mark, certificate_eligible_mark, published")
    .eq("id", id)
    .maybeSingle();

  if (error || !mockTest) {
    return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
  }

  if (!mockTest.published) {
    // Allow admins to preview draft mock tests
    const { data: profile } = await admin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "This mock test is not published yet" }, { status: 403 });
    }
  }

  const { data: mtQuestions, error: qErr } = await admin
    .from("mock_test_questions")
    .select("section_name, sort_order, questions(id, text_en, options, difficulty)")
    .eq("mock_test_id", mockTest.id)
    .order("sort_order", { ascending: true });

  if (qErr) {
    return NextResponse.json({ error: qErr.message }, { status: 500 });
  }

  const questions = (mtQuestions || [])
    .map((row) => {
      const q = row.questions as unknown as {
        id: string;
        text_en: string;
        options: unknown;
        difficulty: string;
      } | null;
      if (!q) return null;
      // Intentionally omit correct_index & explanation_en during live exam!
      return {
        id: q.id,
        section_name: row.section_name,
        text_en: q.text_en,
        options: normalizeOptions(q.options),
        difficulty: q.difficulty || "medium",
      };
    })
    .filter(Boolean);

  return NextResponse.json({
    mockTest: {
      id: mockTest.id,
      title: mockTest.title_en,
      duration_min: Number(mockTest.duration_min) || 30,
      sections: Array.isArray(mockTest.sections) ? mockTest.sections.map(String) : ["General Awareness"],
      negative_marking: Number(mockTest.negative_marking ?? 0.5),
      pass_mark: Number(mockTest.pass_mark ?? 40),
      certificate_eligible_mark: Number(mockTest.certificate_eligible_mark ?? 60),
    },
    questions,
  });
}
