import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_MICRO_PACKS,
  MICRO_PACKS_SETTINGS_KEY,
  type MicroTopicPack,
} from "@/lib/micro-packs";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("site_settings")
      .select("value")
      .eq("key", MICRO_PACKS_SETTINGS_KEY)
      .maybeSingle();

    const stored = Array.isArray(data?.value) ? (data.value as MicroTopicPack[]) : null;
    const allPacks = (stored && stored.length > 0 ? stored : DEFAULT_MICRO_PACKS)
      .filter((p) => p.published)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    if (slug) {
      const match = allPacks.find((p) => p.slug === slug);
      if (!match) {
        return NextResponse.json({ error: "Micro-topic pack not found" }, { status: 404 });
      }
      return NextResponse.json({ pack: match, totalPacks: allPacks.length });
    }

    return NextResponse.json({ packs: allPacks });
  } catch (err) {
    console.error("GET /api/micro-packs error:", err);
    return NextResponse.json({ packs: DEFAULT_MICRO_PACKS });
  }
}
