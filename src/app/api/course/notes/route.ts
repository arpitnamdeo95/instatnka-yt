import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

export async function GET(req: NextRequest) {
  const partId = req.nextUrl.searchParams.get("partId") || "";
  if (!isSupabaseConfigured()) {
    return NextResponse.json(partId ? { noteText: "" } : { notes: [] });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json(partId ? { noteText: "" } : { notes: [] });

  const admin = createAdminClient();
  if (!partId) {
    const { data } = await admin
      .from("part_notes")
      .select("part_id, note_text, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    return NextResponse.json({ notes: data || [] });
  }

  const { data } = await admin
    .from("part_notes")
    .select("note_text, updated_at")
    .eq("user_id", user.id)
    .eq("part_id", partId)
    .maybeSingle();

  return NextResponse.json({ noteText: data?.note_text || "", updatedAt: data?.updated_at || null });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { partId, noteText } = await req.json();
  if (!partId) {
    return NextResponse.json({ error: "Missing partId" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("part_notes").upsert(
    {
      user_id: user.id,
      part_id: partId,
      note_text: String(noteText || ""),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,part_id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, updatedAt: new Date().toISOString() });
}
