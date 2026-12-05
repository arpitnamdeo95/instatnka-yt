import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      return NextResponse.json({ ok: true, logged: false });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminClient();
    await admin.from("security_logs").insert({
      user_id: user?.id ?? null,
      event_type: String(body.eventType || "watermark_tamper"),
      details: {
        partId: body.partId ?? null,
        reason: body.reason ?? "unknown",
        ua: req.headers.get("user-agent")?.slice(0, 120) ?? null,
      },
    });

    return NextResponse.json({ ok: true, logged: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
