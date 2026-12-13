import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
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

  const { data: part } = await admin
    .from("parts")
    .select("id, course_id, is_free_preview")
    .eq("id", partId)
    .maybeSingle();

  if (!part) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  if (!part.is_free_preview) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ data: profile }, { data: purchase }] = await Promise.all([
      admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
      admin
        .from("course_purchases")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("course_id", part.course_id)
        .eq("status", "active")
        .maybeSingle(),
    ]);

    const isAdmin = profile?.role === "admin";
    const validPurchase = Boolean(
      purchase && (!purchase.expires_at || new Date(purchase.expires_at).getTime() > Date.now())
    );

    if (!isAdmin && !validPurchase) {
      return NextResponse.json({ error: "Course access required" }, { status: 403 });
    }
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
