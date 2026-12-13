import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, fetchLiveCourse } from "@/lib/queries/course";
import { pgUuid } from "@/lib/validation";

const CreateCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Coupon code must be at least 2 characters.")
    .max(24, "Coupon code must be 24 characters or less."),
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.number().int().min(1, "Discount amount must be at least 1."),
  max_uses: z.number().int().min(1).nullable().optional(),
  expires_at: z.string().nullable().optional(),
});

const PatchCouponSchema = z.union([
  z.object({
    priceInr: z.number().int().min(1).max(100000),
    originalPriceInr: z.number().int().min(1).max(200000).optional(),
    countdownEndAt: z.string().nullable().optional(),
  }),
  z.object({
    couponId: pgUuid(),
    active: z.boolean(),
  }),
]);

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, coupons: [], coursePriceInr: 499 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createAdminClient();
  const [{ data: coupons, error: couponsErr }, { course }] = await Promise.all([
    admin.from("coupons").select("*").order("code", { ascending: true }),
    fetchLiveCourse(),
  ]);

  if (couponsErr) {
    return NextResponse.json(
      { error: `Could not load coupons: ${couponsErr.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    configured: true,
    coupons: coupons || [],
    courseId: course?.id || null,
    coursePriceInr: course?.priceInr ?? 499,
    courseOriginalPriceInr: course?.originalPriceInr ?? 999,
    countdownEndAt: course?.countdownEndAt ?? null,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = PatchCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid number and try again." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  if ("couponId" in parsed.data) {
    const { error } = await admin
      .from("coupons")
      .update({ active: parsed.data.active })
      .eq("id", parsed.data.couponId);
    if (error) {
      return NextResponse.json(
        { error: "Could not update coupon status. Please try again." },
        { status: 500 }
      );
    }

    await logAdminAction({
      adminId: auth.adminId,
      action: parsed.data.active ? "enable_coupon" : "disable_coupon",
      entity: "coupons",
      entityId: parsed.data.couponId,
      details: { active: parsed.data.active },
    });

    return NextResponse.json({ ok: true });
  }

  const pricePaise = parsed.data.priceInr * 100;
  const originalPricePaise =
    typeof parsed.data.originalPriceInr === "number"
      ? Math.max(pricePaise, parsed.data.originalPriceInr * 100)
      : undefined;
  const countdownEndAt =
    parsed.data.countdownEndAt !== undefined
      ? parsed.data.countdownEndAt && parsed.data.countdownEndAt.trim()
        ? new Date(parsed.data.countdownEndAt).toISOString()
        : null
      : undefined;

  const { course } = await fetchLiveCourse();
  if (course) {
    const updatePayload: Record<string, unknown> = {
      price_paise: pricePaise,
      updated_at: new Date().toISOString(),
    };
    if (originalPricePaise !== undefined) {
      updatePayload.original_price_paise = originalPricePaise;
    }
    if (countdownEndAt !== undefined) {
      updatePayload.countdown_end_at = countdownEndAt;
    }
    await admin.from("courses").update(updatePayload).eq("id", course.id);
  }
  await admin.from("plans").update({ price_paise: pricePaise }).eq("active", true);

  await logAdminAction({
    adminId: auth.adminId,
    action: "update_course_price",
    entity: "courses",
    entityId: course?.id,
    details: { pricePaise, originalPricePaise, countdownEndAt },
  });

  return NextResponse.json({ ok: true, pricePaise, originalPricePaise, countdownEndAt });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = CreateCouponSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Please fill all required fields.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const cleanCode = parsed.data.code.replace(/\s+/g, "").toUpperCase();
  if (cleanCode.length < 2) {
    return NextResponse.json(
      { error: "Coupon code must have at least 2 letters or numbers (no spaces)." },
      { status: 400 }
    );
  }

  if (parsed.data.discount_type === "percent" && parsed.data.discount_value > 99) {
    return NextResponse.json(
      { error: "Percent discount must be between 1% and 99%." },
      { status: 400 }
    );
  }

  const expiresAtIso =
    parsed.data.expires_at && parsed.data.expires_at.trim()
      ? new Date(parsed.data.expires_at).toISOString()
      : null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .insert({
      code: cleanCode,
      discount_type: parsed.data.discount_type,
      discount_value: parsed.data.discount_value,
      max_uses: parsed.data.max_uses ?? null,
      expires_at: expiresAtIso,
      active: true,
    })
    .select("*")
    .single();

  if (error || !data) {
    const isDuplicate =
      error?.code === "23505" ||
      (error?.message || "").toLowerCase().includes("duplicate");
    return NextResponse.json(
      {
        error: isDuplicate
          ? `The code "${cleanCode}" already exists. Please choose a different name.`
          : error?.message || "Could not create coupon. Please try again.",
      },
      { status: isDuplicate ? 409 : 500 }
    );
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "create_coupon",
    entity: "coupons",
    entityId: data.id,
    details: { code: data.code },
  });

  return NextResponse.json({ coupon: data }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let couponId = req.nextUrl.searchParams.get("id");
  if (!couponId) {
    const body = await req.json().catch(() => null);
    if (body && typeof body.id === "string") {
      couponId = body.id;
    }
  }

  if (!couponId) {
    return NextResponse.json({ error: "Missing coupon id." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("coupons").delete().eq("id", couponId);
  if (error) {
    return NextResponse.json(
      { error: `Could not delete coupon: ${error.message}` },
      { status: 500 }
    );
  }

  await logAdminAction({
    adminId: auth.adminId,
    action: "delete_coupon",
    entity: "coupons",
    entityId: couponId,
    details: {},
  });

  return NextResponse.json({ ok: true });
}
