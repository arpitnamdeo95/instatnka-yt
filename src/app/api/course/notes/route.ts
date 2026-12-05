import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET(req: NextRequest) {
  const partId = req.nextUrl.searchParams.get("partId") || "";
  if (!isSupabaseConfigured() || !partId) {
    return NextResponse.json({ noteText: "" });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ noteText: "" });

  const admin = createAdminClient();
  const { data } = await admin
    .from("part_notes")
    .select("note_text")
    .eq("user_id", user.id)
    .eq("part_id", partId)
    .single();

  return NextResponse.json({ noteText: data?.note_text || "" });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { partId, noteText } = await req.json();
  const admin = createAdminClient();
  await admin.from("part_notes").upsert(
    {
      user_id: user.id,
      part_id: partId,
      note_text: String(noteText || ""),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,part_id" }
  );

  return NextResponse.json({ ok: true });
}
