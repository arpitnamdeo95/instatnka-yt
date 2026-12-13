import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const [{ data: tests, error }, { data: links }] = await Promise.all([
    admin
      .from("mock_tests")
      .select("id, title_en, duration_min, sections, negative_marking, pass_mark, certificate_eligible_mark, published, created_at")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    admin.from("mock_test_questions").select("mock_test_id"),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const questionCounts: Record<string, number> = {};
  for (const row of links || []) {
    questionCounts[row.mock_test_id] = (questionCounts[row.mock_test_id] || 0) + 1;
  }

  let recentAttempts: Array<{
    id: string;
    mock_test_id: string;
    total_score: number;
    passed: boolean;
    submitted_at: string;
  }> = [];

  if (user) {
    const { data: attempts } = await admin
      .from("mock_attempts")
      .select("id, mock_test_id, total_score, passed, submitted_at")
      .eq("user_id", user.id)
      .order("submitted_at", { ascending: false })
      .limit(10);

    recentAttempts = (attempts || []).map((a) => ({
      id: a.id,
      mock_test_id: a.mock_test_id,
      total_score: Number(a.total_score),
      passed: Boolean(a.passed),
      submitted_at: a.submitted_at,
    }));
  }

  const mockTests = (tests || [])
    .map((t) => ({
      id: t.id,
      title: t.title_en,
      duration: Number(t.duration_min) || 30,
      questions: questionCounts[t.id] || 0,
      negative: Number(t.negative_marking ?? 0.5).toFixed(2),
      passMark: `${Math.round(Number(t.certificate_eligible_mark ?? 60))}%`,
      sections: Array.isArray(t.sections) && t.sections.length > 0 ? t.sections.map(String) : ["General Awareness"],
    }))
    .filter((t) => t.questions > 0);

  return NextResponse.json({ mockTests, recentAttempts });
}
