import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

/**
 * Daily Access Expiry Reminder Check.
 * Finds active purchases expiring within the next 7 days.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, expiringCount: 0 });
  }

  const admin = createAdminClient();
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 86400_000).toISOString();

  const { data: expiring } = await admin
    .from("course_purchases")
    .select("id, user_id, expires_at")
    .eq("status", "active")
    .not("expires_at", "is", null)
    .gte("expires_at", now.toISOString())
    .lte("expires_at", in7Days);

  return NextResponse.json({
    configured: true,
    expiringCount: (expiring || []).length,
  });
}
