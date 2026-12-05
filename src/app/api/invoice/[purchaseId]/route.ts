import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { brandConfig } from "@/config/brand";
import { buildGstInvoiceHtml } from "@/lib/invoice";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ purchaseId: string }> }
) {
  const { purchaseId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: purchase } = await admin
    .from("course_purchases")
    .select("*")
    .eq("id", purchaseId)
    .eq("user_id", user.id)
    .single();

  if (!purchase) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("name, email")
    .eq("id", user.id)
    .single();

  const html = buildGstInvoiceHtml({
    invoiceNumber: `INV-${purchase.id.slice(0, 8).toUpperCase()}`,
    issuedDate: new Date(purchase.created_at).toISOString().slice(0, 10),
    buyerName: profile?.name || "Student",
    buyerEmail: profile?.email || user.email || "",
    courseTitle: brandConfig.course.titleEn,
    totalPaise: purchase.amount_paise,
  });

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
