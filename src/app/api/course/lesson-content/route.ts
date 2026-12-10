import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ content: null, tagsMap: {} });
  }

  const admin = createAdminClient();
  const partId = req.nextUrl.searchParams.get("partId");
  const allTags = req.nextUrl.searchParams.get("allTags") === "1";

  if (allTags) {
    const { data } = await admin
      .from("audit_log")
      .select("entity_id, details, created_at")
      .eq("entity", "lesson_content")
      .order("created_at", { ascending: false })
      .limit(300);

    const tagsMap: Record<
      string,
      {
        monthTag: string;
        topicTag: string;
        mcqCount: number;
        flashcardCount: number;
        hasNotes: boolean;
      }
    > = {};

    for (const row of data || []) {
      const id = row.entity_id;
      if (!id || tagsMap[id]) continue;
      tagsMap[id] = {
        monthTag: String(row.details?.monthTag || ""),
        topicTag: String(row.details?.topicTag || ""),
        mcqCount: Array.isArray(row.details?.mcqs) ? row.details.mcqs.length : 0,
        flashcardCount: Array.isArray(row.details?.flashcards) ? row.details.flashcards.length : 0,
        hasNotes: Boolean(String(row.details?.paragraphs || "").trim()),
      };
    }

    return NextResponse.json({ tagsMap });
  }

  if (!partId) {
    return NextResponse.json({ error: "Missing partId" }, { status: 400 });
  }

  const { data } = await admin
    .from("audit_log")
    .select("details")
    .eq("entity", "lesson_content")
    .eq("entity_id", partId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({
    content: data?.details || {
      monthTag: "",
      topicTag: "",
      paragraphs: "",
      mcqs: [],
      flashcards: [],
      links: [],
    },
  });
}
