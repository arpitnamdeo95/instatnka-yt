import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEmailProvider } from "@/lib/email/provider";
import { brandConfig } from "@/config/brand";
import { pgUuid } from "@/lib/validation";

const RemindSchema = z.object({
  leadId: pgUuid(),
  email: z.string().email(),
  name: z.string().min(1).max(120),
  couponCode: z.string().trim().max(32).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = RemindSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead email details." }, { status: 400 });
  }

  const { leadId, email, name, couponCode } = parsed.data;
  const cleanCode = couponCode ? couponCode.replace(/\s+/g, "").toUpperCase() : "";
  const firstName = name.split(" ")[0] || "Student";

  const subject = cleanCode
    ? `${firstName}, use code ${cleanCode} to complete your 2026 Current Affairs enrollment`
    : `${firstName}, your 2026 Current Affairs seat on InstantKA is ready`;

  const message = cleanCode
    ? `Hi ${firstName},\n\nWe noticed you recently checked out the 2026 Current Affairs Year-End Course on InstantKA.\n\nTo help you get started right away, use coupon code ${cleanCode} at checkout for an instant discount!\n\nYou'll unlock all 15–20 min HD video lessons, swipeable mobile Slide E-Books, Daily 5-MCQ drills, Exam-Eve Cram Sheet, and 1 full year of 2-device access.`
    : `Hi ${firstName},\n\nWe noticed you recently checked out the 2026 Current Affairs Year-End Course on InstantKA.\n\nYour account is ready — finish enrolling in 30 seconds to unlock all 15–20 min HD video lessons, swipeable mobile Slide E-Books, Daily 5-MCQ drills, Exam-Eve Cram Sheet, and 1 full year of access.`;

  try {
    const result = await getEmailProvider().sendBroadcast({
      to: email,
      subject,
      title: cleanCode
        ? `Special Code ${cleanCode} — Complete Your Enrollment`
        : "Finish Unlocking Your 2026 Current Affairs Course",
      message,
      ctaLabel: cleanCode ? `Apply ${cleanCode} & Enroll Now` : "Complete My Enrollment",
      ctaHref: `${brandConfig.domain}/#buy`,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Could not send reminder email." },
        { status: 500 }
      );
    }

    const admin = createAdminClient();
    await admin.from("leads").update({ status: "follow_up" }).eq("id", leadId);

    await logAdminAction({
      adminId: auth.adminId,
      action: "send_lead_reminder",
      entity: "leads",
      entityId: leadId,
      details: { email, couponCode: cleanCode || null },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not send reminder email." },
      { status: 500 }
    );
  }
}
