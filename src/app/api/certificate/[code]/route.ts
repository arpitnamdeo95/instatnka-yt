import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCertificatePdf } from "@/lib/pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  let studentName = "Rahul Kumar";
  let testTitle = "SSC CGL Current Affairs Mock #1";
  let scoreText = "85%";
  let issuedDate = "27 Nov 2026";

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const admin = createAdminClient();
      const { data: cert } = await admin
        .from("certificates")
        .select("*")
        .eq("code", code)
        .single();

      if (cert) {
        studentName = cert.student_name;
        testTitle = cert.test_title;
        scoreText = `${cert.score}%`;
        issuedDate = new Date(cert.issued_at).toLocaleDateString("en-IN");
      }
    }
  } catch {
    // Allow demo generation if Supabase is not yet configured
  }

  const pdfBytes = await generateCertificatePdf({
    studentName,
    testTitle,
    scoreText,
    issuedDate,
    code,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="InstantKA_Certificate_${code}.pdf"`,
    },
  });
}
