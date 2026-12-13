import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCertificatePdf } from "@/lib/pdf";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const rl = checkRateLimit(`cert:${getClientIp(req.headers)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { code } = await context.params;
  const safeCode = code.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "CERT";

  let studentName = "Rahul Kumar";
  let testTitle = "SSC CGL Current Affairs Mock #1";
  let scoreText = "85%";
  let issuedDate = "27 Nov 2026";

  const isLive = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder") &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  if (isLive) {
    try {
      const admin = createAdminClient();
      const { data: cert } = await admin
        .from("certificates")
        .select("*")
        .eq("code", safeCode)
        .maybeSingle();

      if (!cert) {
        return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
      }

      studentName = cert.student_name;
      testTitle = cert.test_title;
      scoreText = `${cert.score}%`;
      issuedDate = new Date(cert.issued_at).toLocaleDateString("en-IN");
    } catch {
      return NextResponse.json({ error: "Certificate lookup failed" }, { status: 500 });
    }
  }

  const pdfBytes = await generateCertificatePdf({
    studentName,
    testTitle,
    scoreText,
    issuedDate,
    code: safeCode,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="InstantKA_Certificate_${safeCode}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
