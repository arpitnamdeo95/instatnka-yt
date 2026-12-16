import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MICROGK_ACCESS_COOKIE,
  createAccessCookieToken,
  getServerMicroGkAccess,
  normalizeIndianPhone,
} from "@/lib/microgk-entitlement";
import { createAdminClient } from "@/lib/supabase/admin";

const RestoreSchema = z.object({
  phone: z.string().min(10).max(16),
});

export async function GET() {
  const access = await getServerMicroGkAccess();
  return NextResponse.json(access);
}

/**
 * Simple no-OTP purchase restore by verified paid mobile number.
 * Only grants access if an active paid entitlement exists in mgk_entitlements.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RestoreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("mgk_entitlements")
      .select("expires_at")
      .eq("phone", cleanPhone)
      .eq("product_code", "full_access")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (error || !data?.expires_at) {
      return NextResponse.json(
        { error: "No active purchase found for this mobile number." },
        { status: 404 }
      );
    }

    const token = createAccessCookieToken(cleanPhone, String(data.expires_at));
    const res = NextResponse.json({
      unlocked: true,
      phone: cleanPhone,
      expiresAt: String(data.expires_at),
    });

    res.cookies.set(MICROGK_ACCESS_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not check purchase right now." },
      { status: 500 }
    );
  }
}
