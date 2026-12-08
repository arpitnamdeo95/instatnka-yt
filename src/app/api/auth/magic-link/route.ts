import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`magic_${ip}`, 5, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many login requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const nextPath =
    typeof body.next === "string" && body.next.startsWith("/") ? body.next : "/dashboard";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Authentication service is not configured." }, { status: 503 });
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });

  const hashedToken = data?.properties?.hashed_token;
  if (error || !hashedToken) {
    return NextResponse.json(
      { error: error?.message || "Could not generate login link." },
      { status: 500 }
    );
  }

  // Direct SSR verification URL on instantka.com (avoids #access_token hash fragments and Supabase Site URL mismatch)
  const signInUrl = `${appUrl}/auth/callback?token_hash=${encodeURIComponent(
    hashedToken
  )}&type=magiclink&next=${encodeURIComponent(nextPath)}`;

  const sent = await getEmailProvider().sendMagicLink({
    to: email,
    signInUrl,
    context: "login",
  });

  if (!sent.ok) {
    return NextResponse.json(
      { error: sent.error || "Failed to send login email via Resend." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
