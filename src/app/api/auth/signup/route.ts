import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`signup_${ip}`, 5, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many sign-up attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Authentication service is not configured." }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (name.length < 2) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters long." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name, name },
  });

  if (error || !data.user) {
    const msg = error?.message || "Could not create account.";
    const friendly = msg.toLowerCase().includes("already")
      ? "An account with this email already exists. Please Sign In instead."
      : msg;
    return NextResponse.json({ error: friendly }, { status: 400 });
  }

  // Ensure profile row has the user's name
  await admin
    .from("profiles")
    .upsert(
      {
        id: data.user.id,
        email,
        name,
        role: "student",
      },
      { onConflict: "id" }
    );

  return NextResponse.json({ ok: true, userId: data.user.id }, { status: 201 });
}
