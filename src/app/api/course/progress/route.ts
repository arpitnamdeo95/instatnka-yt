import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const ProgressSchema = z.object({
  partId: z.string().min(1),
  watchedSeconds: z.number().int().nonnegative().optional(),
  watchedPercent: z.number().int().min(0).max(100).optional(),
  completed: z.boolean().optional(),
  lastEbookPage: z.number().int().min(1).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid progress payload" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { partId, watchedSeconds, watchedPercent, completed, lastEbookPage } = parsed.data;

    await admin.from("part_progress").upsert(
      {
        user_id: user.id,
        part_id: partId,
        ...(watchedSeconds !== undefined ? { watched_seconds: watchedSeconds } : {}),
        ...(watchedPercent !== undefined ? { watched_percent: watchedPercent } : {}),
        ...(completed !== undefined ? { completed } : {}),
        ...(lastEbookPage !== undefined ? { last_ebook_page: lastEbookPage } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,part_id" }
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save progress" }, { status: 500 });
  }
}
