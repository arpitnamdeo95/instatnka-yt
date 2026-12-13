import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const capiSchema = z.object({
  eventId: z.string().min(4),
  eventName: z.enum(["PageView", "ViewContent", "Lead", "InitiateCheckout", "Purchase"]),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  valuePaise: z.number().int().nonnegative().optional(),
  eventSourceUrl: z.string().optional(),
  utm: z
    .object({
      utm_source: z.string().optional(),
      utm_campaign: z.string().optional(),
      fbp: z.string().optional(),
      fbc: z.string().optional(),
    })
    .optional(),
});

function sha256Lower(value: string): string {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const rl = checkRateLimit(`capi:${getClientIp(request.headers)}`, 45, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }
    const body = await request.json();
    const parsed = capiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tracking payload" }, { status: 400 });
    }

    const { eventId, eventName, email, phone, valuePaise, eventSourceUrl, utm } =
      parsed.data;
    const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
    const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
    const testEventCode = process.env.META_CAPI_TEST_EVENT_CODE;

    let capiSent = false;
    if (pixelId && accessToken) {
      const payload: Record<string, unknown> = {
        data: [
          {
            event_name: eventName,
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,
            action_source: "website",
            event_source_url: eventSourceUrl,
            user_data: {
              em: email ? [sha256Lower(email)] : undefined,
              ph: phone ? [sha256Lower(phone.replace(/\D/g, ""))] : undefined,
              fbp: utm?.fbp,
              fbc: utm?.fbc,
              client_user_agent: request.headers.get("user-agent") || undefined,
            },
            custom_data:
              typeof valuePaise === "number"
                ? { currency: "INR", value: valuePaise / 100 }
                : undefined,
          },
        ],
      };

      if (testEventCode) {
        payload.test_event_code = testEventCode;
      }

      const res = await fetch(
        `https://graph.facebook.com/v20.0/${pixelId}/events?access_token=${accessToken}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      ).catch(() => null);

      capiSent = Boolean(res?.ok);
    }

    const admin = createAdminClient();
    if (admin) {
      await admin
        .from("tracking_events")
        .upsert(
          {
            event_id: eventId,
            event_name: eventName,
            user_email: email?.toLowerCase() ?? null,
            value_paise: valuePaise ?? null,
            utm_source: utm?.utm_source ?? null,
            utm_campaign: utm?.utm_campaign ?? null,
            capi_sent: capiSent,
          },
          { onConflict: "event_id" }
        );
    }

    return NextResponse.json({ ok: true, eventId, capiSent });
  } catch {
    return NextResponse.json({ error: "Tracking error" }, { status: 500 });
  }
}
