import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getServerMicroGkAccess } from "@/lib/microgk-entitlement";
import { microgkConfig } from "@/config/microgk";
import {
  DEFAULT_MICRO_PACKS,
  MICRO_PACKS_SETTINGS_KEY,
  type MicroTopicPack,
} from "@/lib/micro-packs";

export const FREE_MICRO_PACK_LIMIT = 2;

async function resolvePaidAccessAndPrice(): Promise<{
  hasPaidAccess: boolean;
  priceInr: number;
}> {
  let hasPaidAccess = false;
  let priceInr: number = microgkConfig.pricing.fullAccessInr;

  try {
    const mgkAccess = await getServerMicroGkAccess();
    if (mgkAccess.hasFullAccess) {
      hasPaidAccess = true;
    }
  } catch {
    // ignore
  }

  try {
    const admin = createAdminClient();
    const { data: course } = await admin
      .from("courses")
      .select("id, price_paise")
      .eq("published", true)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (course && typeof course.price_paise === "number" && course.price_paise >= 100) {
      priceInr = Math.round(course.price_paise / 100);
    }

    if (!hasPaidAccess) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await admin
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.role === "admin") {
          hasPaidAccess = true;
        } else {
          const { data: purchase } = await admin
            .from("course_purchases")
            .select("id, expires_at")
            .eq("user_id", user.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (
            purchase &&
            (!purchase.expires_at ||
              new Date(purchase.expires_at).getTime() > Date.now())
          ) {
            hasPaidAccess = true;
          }
        }
      }
    }
  } catch {
    // fallback safely to unpaid + config price
  }

  return { hasPaidAccess, priceInr };
}

function decoratePack(
  pack: MicroTopicPack,
  index: number,
  hasPaidAccess: boolean
) {
  const isFreePreview = index < FREE_MICRO_PACK_LIMIT;
  const locked = !hasPaidAccess && !isFreePreview;

  const baseMeta = {
    slidesCount: pack.slides.length,
    flashcardsCount: pack.flashcards.length,
    wordRainCount: pack.wordRain.length,
    quizCount: pack.quiz.length,
    isFreePreview,
    locked,
  };

  if (locked) {
    // Security: NEVER leak paid slides, flashcards, word rain, or quiz to unpaid users
    return {
      ...pack,
      slides: [],
      flashcards: [],
      wordRain: [],
      quiz: [],
      ...baseMeta,
    };
  }

  return {
    ...pack,
    ...baseMeta,
  };
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  const { hasPaidAccess, priceInr } = await resolvePaidAccessAndPrice();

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

    const safePacks = allPacks.map((p, idx) => decoratePack(p, idx, hasPaidAccess));

    if (slug) {
      const idx = allPacks.findIndex((p) => p.slug === slug);
      if (idx === -1) {
        return NextResponse.json({ error: "Micro-topic pack not found" }, { status: 404 });
      }
      const decorated = safePacks[idx];
      return NextResponse.json({
        pack: decorated,
        locked: decorated.locked,
        hasPaidAccess,
        freeLimit: FREE_MICRO_PACK_LIMIT,
        priceInr,
        totalPacks: allPacks.length,
      });
    }

    return NextResponse.json({
      packs: safePacks,
      hasPaidAccess,
      freeLimit: FREE_MICRO_PACK_LIMIT,
      priceInr,
    });
  } catch (err) {
    console.error("GET /api/micro-packs error:", err);
    const fallbackPacks = DEFAULT_MICRO_PACKS.filter((p) => p.published).map((p, idx) =>
      decoratePack(p, idx, hasPaidAccess)
    );
    return NextResponse.json({
      packs: fallbackPacks,
      hasPaidAccess,
      freeLimit: FREE_MICRO_PACK_LIMIT,
      priceInr,
    });
  }
}
