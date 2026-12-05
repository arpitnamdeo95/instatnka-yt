import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

/**
 * DPDP Act Compliance: Export personal data or request account deletion.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const [{ data: profile }, { data: purchases }, { data: progress }, { data: consents }] =
    await Promise.all([
      admin.from("profiles").select("*").eq("id", user.id).single(),
      admin.from("course_purchases").select("*").eq("user_id", user.id),
      admin.from("part_progress").select("*").eq("user_id", user.id),
      admin.from("user_consents").select("*").eq("user_id", user.id),
    ]);

  return new NextResponse(
    JSON.stringify({ exportedAt: new Date().toISOString(), profile, purchases, progress, consents }, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="my-instantka-data.json"',
      },
    }
  );
}

export async function DELETE() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  await admin.auth.admin.deleteUser(user.id);
  return NextResponse.json({ deleted: true });
}
