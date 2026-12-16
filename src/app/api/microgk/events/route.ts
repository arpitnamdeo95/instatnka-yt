import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const EventSchema = z.object({
  anonId: z.string().min(4).max(120),
  eventName: z.enum([
    "PageView",
    "ViewContent",
    "AnsweredQ1",
    "SampleCompleted",
    "InitiateCheckout",
    "Purchase",
  ]),
  eventId: z.string().min(4).max(160),
  moduleSlug: z.string().max(120).optional(),
  valueInr: z.number().nonnegative().optional(),
  utm: z.record(z.string(), z.string()).optional(),
  sourceUrl: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = EventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    const { anonId, eventName, eventId, moduleSlug, valueInr, utm, sourceUrl } = parsed.data;

    // 1. Log idempotently to mgk_funnel_events (unique on event_id)
    try {
      const supabase = createAdminClient();
      await supabase.from("mgk_funnel_events").upsert(
        {
          anon_id: anonId,
          event_name: eventName,
          event_id: eventId,
          module_slug: moduleSlug || null,
          utm_json: utm || {},
        },
        { onConflict: "event_id", ignoreDuplicates: true }
      );
    } catch {
      // ignore if migration not applied yet
    }

    // 2. Forward to Meta Conversions API when configured (deduplicated via event_id)
    const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
    const capiToken = process.env.META_CAPI_ACCESS_TOKEN;

    if (pixelId && capiToken && eventName !== "AnsweredQ1") {
      const userAgent = req.headers.get("user-agent") || undefined;
      const clientIp =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;

      const customData: Record<string, unknown> = {};
      if (moduleSlug) customData.content_name = moduleSlug;
      if (typeof valueInr === "number") {
        customData.value = valueInr;
        customData.currency = "INR";
      }

      fetch(`https://graph.facebook.com/v20.0/${pixelId}/events?access_token=${capiToken}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: eventId,
              action_source: "website",
              event_source_url: sourceUrl,
              user_data: {
                client_ip_address: clientIp,
                client_user_agent: userAgent,
                external_id: anonId,
              },
              custom_data: customData,
            },
          ],
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
