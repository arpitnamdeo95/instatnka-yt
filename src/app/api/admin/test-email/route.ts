import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getEmailProvider } from "@/lib/email/provider";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  return NextResponse.json({
    configured: Boolean(process.env.RESEND_API_KEY),
    from: process.env.EMAIL_FROM || "InstantKA <onboarding@resend.dev>",
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { to } = await req.json();
  if (!to || typeof to !== "string" || !to.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid recipient email." }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      { error: "RESEND_API_KEY is not set in your environment variables yet." },
      { status: 400 }
    );
  }

  const result = await getEmailProvider().sendTestEmail({ to: to.trim() });
  if (!result.ok) {
    return NextResponse.json({ error: result.error || "Resend failed to send." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: result.id });
}
