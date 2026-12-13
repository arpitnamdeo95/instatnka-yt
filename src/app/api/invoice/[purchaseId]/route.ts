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
  const [{ data: purchase }, { data: callerProfile }] = await Promise.all([
    admin.from("course_purchases").select("*").eq("id", purchaseId).maybeSingle(),
    admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  if (!purchase) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const isOwner = purchase.user_id === user.id;
  const isAdmin = callerProfile?.role === "admin";
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [{ data: buyerProfile }, { data: buyerAuth }] = await Promise.all([
    admin.from("profiles").select("name, email").eq("id", purchase.user_id).maybeSingle(),
    admin.auth.admin.getUserById(purchase.user_id),
  ]);

  const html = buildGstInvoiceHtml({
    invoiceNumber: `INV-${purchase.id.slice(0, 8).toUpperCase()}`,
    issuedDate: new Date(purchase.created_at).toISOString().slice(0, 10),
    buyerName:
      buyerProfile?.name ||
      buyerAuth?.user?.user_metadata?.full_name ||
      buyerAuth?.user?.email?.split("@")[0] ||
      "Student",
    buyerEmail: buyerProfile?.email || buyerAuth?.user?.email || "",
    courseTitle: brandConfig.course.titleEn,
    totalPaise: purchase.amount_paise,
    paymentId: purchase.razorpay_payment_id || purchase.id.slice(0, 14),
    status: purchase.status,
  });

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
    },
  });
}
