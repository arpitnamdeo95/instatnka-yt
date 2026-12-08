import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(`resend_${ip}`, 5, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const { identifier } = await req.json();
  const value = String(identifier || "").trim().toLowerCase();
  if (!value) {
    return NextResponse.json({ error: "Enter your email or phone number." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      message: "If an account exists, a login link has been sent.",
    });
  }

  const admin = createAdminClient();
  let email = value.includes("@") ? value : null;

  if (!email) {
    const { data: prof } = await admin
      .from("profiles")
      .select("id")
      .ilike("phone", `%${value.slice(-10)}%`)
      .limit(1)
      .maybeSingle();

    if (prof?.id) {
      const { data: authUser } = await admin.auth.admin.getUserById(prof.id);
      email = authUser?.user?.email || null;
    }
  }

  if (email) {
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");
    const { data } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });

    const hashedToken = data?.properties?.hashed_token;
    if (hashedToken) {
      const signInUrl = `${appUrl}/auth/callback?token_hash=${encodeURIComponent(
        hashedToken
      )}&type=magiclink&next=%2Fdashboard`;

      await getEmailProvider().sendMagicLink({
        to: email,
        signInUrl,
        context: "resend_access",
      });
    }
  }

  return NextResponse.json({
    ok: true,
    message: "If a matching account exists, a fresh access link has been sent to your email.",
  });
}
