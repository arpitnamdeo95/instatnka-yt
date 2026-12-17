import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

const VALID_AVATARS = new Set([
  "male-1",
  "male-2",
  "male-3",
  "male-4",
  "female-1",
  "female-2",
  "female-3",
  "female-4",
]);

export async function PATCH(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : undefined;
  const avatarId =
    typeof body.avatarId === "string" && VALID_AVATARS.has(body.avatarId)
      ? body.avatarId
      : undefined;

  if (name.length < 2 || name.length > 40) {
    return NextResponse.json(
      { error: "Username must be between 2 and 40 characters." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const profileUpdate: Record<string, unknown> = {
    name,
    updated_at: new Date().toISOString(),
  };
  if (phone !== undefined) {
    profileUpdate.phone = phone || null;
  }

  const { error } = await admin.from("profiles").update(profileUpdate).eq("id", user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Persist username & avatar_id in Supabase Auth user_metadata so it syncs across devices
  try {
    const nextMeta: Record<string, unknown> = {
      ...(user.user_metadata || {}),
      full_name: name,
      username: name,
      onboarding_done: true,
    };
    if (avatarId) {
      nextMeta.avatar_id = avatarId;
    }
    await admin.auth.admin.updateUserById(user.id, { user_metadata: nextMeta });
  } catch {
    // Non-fatal; profiles table already updated
  }

  return NextResponse.json({ ok: true, name, phone: phone ?? null, avatarId: avatarId ?? null });
}
