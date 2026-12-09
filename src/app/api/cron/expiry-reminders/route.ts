import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";

/**
 * Daily Access Expiry Reminder Job.
 * Finds active purchases expiring within the next 7 days and sends Resend reminder emails.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const hasValidCron = Boolean(
    cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`
  );
  if (!hasValidCron) {
    const adminAuth = await requireAdmin();
    if (!adminAuth.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, expiringCount: 0, sentCount: 0 });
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

  let sentCount = 0;
  const emailProvider = getEmailProvider();

  for (const row of expiring || []) {
    try {
      const [{ data: userData }, { data: prof }] = await Promise.all([
        admin.auth.admin.getUserById(row.user_id),
        admin.from("profiles").select("name").eq("id", row.user_id).maybeSingle(),
      ]);
      const to = userData?.user?.email;
      if (to && row.expires_at) {
        const res = await emailProvider.sendExpiryReminder({
          to,
          studentName: prof?.name || "Student",
          expiresAt: row.expires_at,
        });
        if (res.ok) sentCount += 1;
      }
    } catch {
      // continue processing other expiring purchases
    }
  }

  return NextResponse.json({
    configured: true,
    expiringCount: (expiring || []).length,
    sentCount,
  });
}
