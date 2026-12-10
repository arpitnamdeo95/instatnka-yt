import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

const SubmitDoubtSchema = z.object({
  lessonTitle: z.string().trim().min(1).max(160).default("General Course Question"),
  question: z.string().trim().min(5, "Please write at least 5 characters.").max(1200),
});

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ doubts: [] });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("audit_log")
    .select("id, details, created_at")
    .eq("entity", "student_doubt")
    .eq("admin_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const doubts = (data || []).map((row) => ({
    id: row.id,
    lessonTitle: String(row.details?.lessonTitle || "General"),
    question: String(row.details?.question || ""),
    status: String(row.details?.status || "open"),
    reply: row.details?.reply ? String(row.details.reply) : null,
    repliedAt: row.details?.repliedAt ? String(row.details.repliedAt) : null,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ doubts });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = SubmitDoubtSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please enter your question." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const [{ data: profile }, { data: purchase }] = await Promise.all([
    admin.from("profiles").select("name, role").eq("id", user.id).maybeSingle(),
    admin
      .from("course_purchases")
      .select("id, expires_at")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .maybeSingle(),
  ]);

  const isAdmin = profile?.role === "admin";
  const hasAccess =
    isAdmin ||
    Boolean(
      purchase && (!purchase.expires_at || new Date(purchase.expires_at).getTime() > Date.now())
    );

  if (!hasAccess) {
    return NextResponse.json(
      { error: "Ask a Doubt is available for Premium members only." },
      { status: 403 }
    );
  }

  const studentName =
    profile?.name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Student";

  const { data, error } = await admin
    .from("audit_log")
    .insert({
      admin_id: user.id,
      action: "submit_doubt",
      entity: "student_doubt",
      entity_id: null,
      details: {
        studentId: user.id,
        studentName,
        studentEmail: user.email || "",
        lessonTitle: parsed.data.lessonTitle,
        question: parsed.data.question,
        status: "open",
        reply: null,
        repliedAt: null,
      },
    })
    .select("id, details, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not save your doubt right now." }, { status: 500 });
  }

  return NextResponse.json(
    {
      doubt: {
        id: data.id,
        lessonTitle: parsed.data.lessonTitle,
        question: parsed.data.question,
        status: "open",
        reply: null,
        repliedAt: null,
        createdAt: data.created_at,
      },
    },
    { status: 201 }
  );
}
