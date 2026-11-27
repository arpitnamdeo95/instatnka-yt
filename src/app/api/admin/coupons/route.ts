import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, logAdminAction } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

const UpdatePlanSchema = z.object({
  priceInr: z.number().int().min(1).max(100000),
});

const CreateCouponSchema = z.object({
  code: z.string().min(3).max(24),
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.number().int().min(1),
  max_uses: z.number().int().min(1).optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = UpdatePlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 });
  }

  const pricePaise = parsed.data.priceInr * 100;
  const admin = createAdminClient();
  await admin.from("plans").update({ price_paise: pricePaise }).eq("active", true);

  await logAdminAction({
    adminId: auth.adminId,
    action: "update_plan_price",
    entity: "plans",
    details: { pricePaise },
  });

  return NextResponse.json({ ok: true, pricePaise });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = CreateCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon payload" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .insert({
      code: parsed.data.code.toUpperCase(),
      discount_type: parsed.data.discount_type,
      discount_value: parsed.data.discount_value,
      max_uses: parsed.data.max_uses ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to create coupon" }, { status: 500 });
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
