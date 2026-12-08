import { NextResponse } from "next/server";
import crypto from "crypto";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canRegisterDevice } from "@/lib/access";

function generateReferralCode(userId: string): string {
  const suffix = userId.replace(/-/g, "").slice(0, 6).toUpperCase();
  return `IKA-${suffix}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") || "magiclink") as EmailOtpType;
  const rawNext = searchParams.get("next") ?? "/dashboard";
  const next = rawNext.startsWith("/") ? rawNext : "/dashboard";
  const refCode = searchParams.get("ref");

  const supabase = await createClient();
  let user = null;

  if (tokenHash) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error || !data.user) {
      return NextResponse.redirect(`${siteUrl}/login?error=link_expired`);
    }
    user = data.user;
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      return NextResponse.redirect(`${siteUrl}/login?error=auth_failed`);
    }
    user = data.user;
  } else {
    return NextResponse.redirect(`${siteUrl}/login?error=missing_code`);
  }

  try {
    const admin = createAdminClient();

    // Ensure profile exists
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (!existingProfile) {
      let referredById: string | null = null;
      if (refCode) {
        const { data: referrer } = await admin
          .from("profiles")
          .select("id")
          .eq("referral_code", refCode.trim().toUpperCase())
          .maybeSingle();
        referredById = referrer?.id ?? null;
      }

      const trialEnds = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      await admin.from("profiles").insert({
        id: user.id,
        email: user.email || null,
        name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Student",
        phone: user.phone || null,
        referral_code: generateReferralCode(user.id),
        referred_by: referredById,
        trial_ends_at: trialEnds,
      });
    }

    // Enforce 2-device limit
    const userAgent = request.headers.get("user-agent") || "unknown";
    const deviceHash = crypto
      .createHash("sha256")
      .update(`${user.id}:${userAgent}`)
      .digest("hex")
      .slice(0, 32);

    const { data: devices } = await admin
      .from("devices")
      .select("device_hash")
      .eq("user_id", user.id);

    const existingHashes = (devices || []).map((d) => d.device_hash);
    const check = canRegisterDevice(existingHashes, deviceHash);

    if (!check.allowed) {
      return NextResponse.redirect(`${siteUrl}/account?device_limit=1`);
    }

    await admin.from("devices").upsert(
      {
        user_id: user.id,
        device_hash: deviceHash,
        label: userAgent.slice(0, 60),
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "user_id,device_hash" }
    );
  } catch {
    // Non-fatal profile/device sync error; still complete authenticated redirect
  }

  return NextResponse.redirect(`${siteUrl}${next}`);
}
