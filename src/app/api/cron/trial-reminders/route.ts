import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";
import { brandConfig } from "@/config/brand";

async function runTrialReminders(req: NextRequest, couponCode?: string) {
  const cronSecret = process.env.CRON_SECRET;
  const hasValidCron = Boolean(
    cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`
  );
  let adminId: string | null = null;
  if (!hasValidCron) {
    const adminAuth = await requireAdmin();
    if (!adminAuth.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    adminId = adminAuth.adminId;
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, day2Sent: 0, day3Sent: 0 });
  }

  const admin = createAdminClient();
  const cleanCode = couponCode ? couponCode.replace(/\s+/g, "").toUpperCase() : "";

  const [{ data: usersPage }, { data: profiles }, { data: purchases }, { data: sentLogs }] =
    await Promise.all([
      admin.auth.admin.listUsers({ perPage: 500 }),
      admin.from("profiles").select("id, name, role"),
      admin.from("course_purchases").select("user_id, status").eq("status", "active"),
      admin
        .from("audit_log")
        .select("entity_id, action")
        .eq("entity", "trial_reminder"),
    ]);

  const paidIds = new Set((purchases || []).map((p) => p.user_id));
  const profileMap = new Map((profiles || []).map((p) => [p.id, p]));
  const alreadySent = new Set((sentLogs || []).map((l) => `${l.entity_id}:${l.action}`));

  const emailProvider = getEmailProvider();
  const now = Date.now();
  let day2Sent = 0;
  let day3Sent = 0;

  for (const u of usersPage?.users || []) {
    if (!u.email || paidIds.has(u.id)) continue;
    const prof = profileMap.get(u.id);
    if (prof?.role === "admin") continue;

    const createdMs = u.created_at ? new Date(u.created_at).getTime() : now;
    const hoursSinceSignup = (now - createdMs) / (60 * 60 * 1000);
    const firstName = (prof?.name || u.email.split("@")[0] || "Student").split(" ")[0];

    // Day 2 reminder (between 24h and 60h after signup)
    if (
      hoursSinceSignup >= 24 &&
      hoursSinceSignup < 60 &&
      !alreadySent.has(`${u.id}:trial_day2`)
    ) {
      const res = await emailProvider
        .sendBroadcast({
          to: u.email,
          subject: `${firstName}, only 1 day left on your InstantKA 3-Day Free Trial!`,
          title: "1 Day Left on Your Free Trial",
          message: cleanCode
            ? `Hi ${firstName},\n\nYour 3-day free trial on InstantKA ends tomorrow! Upgrade to Premium now using code ${cleanCode} to unlock all 2026 HD video lessons, swipeable Slide E-Books, Word Rain, 3D Flashcards, Daily 5-MCQ drills, and 1 full year of access.`
            : `Hi ${firstName},\n\nYour 3-day free trial on InstantKA ends tomorrow! Upgrade to Premium now to unlock all 2026 HD video lessons, swipeable Slide E-Books, Word Rain, 3D Flashcards, Daily 5-MCQ drills, and 1 full year of access.`,
          ctaLabel: cleanCode ? `Use ${cleanCode} & Buy Premium` : "Buy Premium Now",
          ctaHref: `${brandConfig.domain}/dashboard?buy=1`,
        })
        .catch(() => ({ ok: false }));

      if (res.ok) {
        day2Sent++;
        await admin.from("audit_log").insert({
          admin_id: adminId || u.id,
          action: "trial_day2",
          entity: "trial_reminder",
          entity_id: u.id,
          details: { email: u.email, couponCode: cleanCode || null },
        });
      }
    }

    // Day 3+ trial ended reminder (after 60h)
    if (hoursSinceSignup >= 60 && !alreadySent.has(`${u.id}:trial_day3`)) {
      const res = await emailProvider
        .sendBroadcast({
          to: u.email,
          subject: cleanCode
            ? `${firstName}, your free trial ended — use ${cleanCode} to unlock Premium`
            : `${firstName}, your InstantKA 3-Day Free Trial has ended`,
          title: "Upgrade to Premium — Unlock Your Full 2026 Course",
          message: cleanCode
            ? `Hi ${firstName},\n\nYour 3-day free trial on InstantKA has ended. As a special welcome offer, use coupon code ${cleanCode} at checkout to unlock full 1-year Premium access — including all HD videos, mobile Slide E-Books, Word Rain, 3D Flashcards, and GST Tax Invoice.`
            : `Hi ${firstName},\n\nYour 3-day free trial on InstantKA has ended. Upgrade to Premium once to unlock full 1-year access — including all HD videos, mobile Slide E-Books, Word Rain, 3D Flashcards, VIP Premium Profile, and GST Tax Invoice.`,
          ctaLabel: cleanCode ? `Apply ${cleanCode} & Unlock` : "Unlock Premium Course",
          ctaHref: `${brandConfig.domain}/dashboard?buy=1`,
        })
        .catch(() => ({ ok: false }));

      if (res.ok) {
        day3Sent++;
        await admin.from("audit_log").insert({
          admin_id: adminId || u.id,
          action: "trial_day3",
          entity: "trial_reminder",
          entity_id: u.id,
          details: { email: u.email, couponCode: cleanCode || null },
        });
      }
    }
  }

  return NextResponse.json({
    ok: true,
    day2Sent,
    day3Sent,
    totalSent: day2Sent + day3Sent,
  });
}

export async function GET(req: NextRequest) {
  return runTrialReminders(req);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  return runTrialReminders(req, typeof body?.couponCode === "string" ? body.couponCode : undefined);
}
