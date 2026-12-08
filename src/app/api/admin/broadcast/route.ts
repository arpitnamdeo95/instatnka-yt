import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";
import { getEmailProvider } from "@/lib/email/provider";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      activeBanner: null,
      history: [],
      enrolledCount: 0,
    });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const [{ data: logs }, { data: purchases }] = await Promise.all([
    admin
      .from("audit_log")
      .select("id, action, details, created_at")
      .eq("entity", "announcement")
      .order("created_at", { ascending: false })
      .limit(15),
    admin.from("course_purchases").select("user_id").eq("status", "active"),
  ]);

  const latest = logs?.[0];
  const activeBanner =
    latest && latest.action === "publish_announcement" && latest.details?.active !== false
      ? {
          id: latest.id,
          title: String(latest.details?.title || ""),
          message: String(latest.details?.message || ""),
          ctaLabel: String(latest.details?.ctaLabel || ""),
          ctaHref: String(latest.details?.ctaHref || "/course"),
          createdAt: latest.created_at,
        }
      : null;

  const uniqueEnrolled = new Set((purchases || []).map((p) => p.user_id)).size;

  return NextResponse.json({
    configured: true,
    activeBanner,
    history: (logs || []).map((l) => ({
      id: l.id,
      action: l.action,
      title: String(l.details?.title || "Cleared Banner"),
      message: String(l.details?.message || ""),
      sentCount: Number(l.details?.sentCount || 0),
      createdAt: l.created_at,
    })),
    enrolledCount: uniqueEnrolled,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json().catch(() => ({}));

  if (body.clear === true) {
    await logAdminAction({
      adminId: auth.adminId,
      action: "clear_announcement",
      entity: "announcement",
      details: { active: false },
    });
    return NextResponse.json({ ok: true, cleared: true });
  }

  const title = String(body.title || "").trim();
  const message = String(body.message || "").trim();
  const ctaLabel = String(body.ctaLabel || "").trim();
  const ctaHref = String(body.ctaHref || "/course").trim();
  const sendEmailBlast = Boolean(body.sendEmailBlast);

  if (!title || !message) {
    return NextResponse.json(
      { error: "Title and message are required." },
      { status: 400 }
    );
  }

  let sentCount = 0;
  let totalRecipients = 0;

  if (sendEmailBlast) {
    const admin = createAdminClient();
    const { data: purchases } = await admin
      .from("course_purchases")
      .select("user_id")
      .eq("status", "active");

    const userIds = Array.from(new Set((purchases || []).map((p) => p.user_id)));
    totalRecipients = userIds.length;
    const provider = getEmailProvider();

    for (const uid of userIds) {
      try {
        const { data: u } = await admin.auth.admin.getUserById(uid);
        const email = u?.user?.email;
        if (email) {
          const res = await provider.sendBroadcast({
            to: email,
            subject: `InstantKA Update: ${title}`,
            title,
            message,
            ctaLabel: ctaLabel || "Open Dashboard",
            ctaHref: ctaHref.startsWith("http")
              ? ctaHref
              : `${(process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "")}${ctaHref.startsWith("/") ? ctaHref : "/dashboard"}`,
          });
          if (res.ok) sentCount += 1;
        }
      } catch {
        // continue sending to remaining enrolled students
      }
    }
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "publish_announcement",
    entity: "announcement",
    details: {
      active: true,
      title,
      message,
      ctaLabel,
      ctaHref,
      sendEmailBlast,
      sentCount,
      totalRecipients,
    },
  });

  return NextResponse.json({ ok: true, sentCount, totalRecipients });
}
