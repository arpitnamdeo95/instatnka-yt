import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSmsProvider } from "@/lib/sms/provider";

const OtpSchema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{9,13}$/, "Invalid phone number"),
});

// Simple in-memory rate limit map (per serverless instance)
const otpRateLimit = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_ENABLE_PHONE_OTP !== "true") {
    return NextResponse.json(
      { error: "Phone OTP is currently disabled pending DLT activation" },
      { status: 503 }
    );
  }

  const body = await req.json();
  const parsed = OtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
  }

  const phone = parsed.data.phone;
  const now = Date.now();
  const entry = otpRateLimit.get(phone);
  if (entry && entry.resetAt > now && entry.count >= 3) {
    return NextResponse.json({ error: "Too many OTP requests. Try later." }, { status: 429 });
  }

  otpRateLimit.set(phone, {
    count: entry && entry.resetAt > now ? entry.count + 1 : 1,
    resetAt: entry && entry.resetAt > now ? entry.resetAt : now + 10 * 60 * 1000,
  });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const result = await getSmsProvider().sendOtp(phone, otp);

  if (!result.ok) {
    return NextResponse.json({ error: result.error || "Failed to send OTP" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: "OTP sent" });
}
