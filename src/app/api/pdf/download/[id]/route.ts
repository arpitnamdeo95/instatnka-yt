import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasAccess } from "@/lib/access";
import { watermarkPdf } from "@/lib/pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role, trial_ends_at, phone, email")
    .eq("id", user.id)
    .single();

  const { data: subs } = await admin
    .from("subscriptions")
    .select("is_active, starts_at, ends_at")
    .eq("user_id", user.id);

  if (!hasAccess(profile, subs || [])) {
    return NextResponse.json({ error: "Subscription required" }, { status: 403 });
  }

  const { data: pdfMeta } = await admin
    .from("pdf_files")
    .select("*")
    .eq("id", id)
    .single();

  if (!pdfMeta) {
    return NextResponse.json({ error: "PDF not found" }, { status: 404 });
  }

  const { data: fileBlob, error: downloadErr } = await admin.storage
    .from("private-pdfs")
    .download(pdfMeta.storage_path);

  if (downloadErr || !fileBlob) {
    return NextResponse.json({ error: "File unavailable" }, { status: 500 });
  }

  const rawBytes = new Uint8Array(await fileBlob.arrayBuffer());
  const watermarkLabel = profile?.phone || profile?.email || user.id;
  const stampedBytes = await watermarkPdf(rawBytes, watermarkLabel);

  const safeFilename =
    String(pdfMeta.title || "instantka-notes.pdf")
      .replace(/[^a-zA-Z0-9._ -]/g, "_")
      .slice(0, 80) || "instantka-notes.pdf";

  return new NextResponse(Buffer.from(stampedBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
