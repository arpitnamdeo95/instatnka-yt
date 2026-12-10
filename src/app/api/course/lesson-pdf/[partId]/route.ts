import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/queries/course";

function wrapText(text: string, maxChars = 84): string[] {
  const lines: string[] = [];
  for (const rawPara of text.split(/\r?\n/)) {
    const words = rawPara.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length > maxChars) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = (current + " " + w).trim();
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function sanitizeAscii(str: string): string {
  return str.replace(/[^\x20-\x7E]/g, " ");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ partId: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { partId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to download PDF notes." }, { status: 401 });
  }

  const admin = createAdminClient();
  const [{ data: part }, { data: profile }, { data: contentRow }] = await Promise.all([
    admin.from("parts").select("id, course_id, title_en, is_free_preview").eq("id", partId).maybeSingle(),
    admin.from("profiles").select("name, phone, role").eq("id", user.id).maybeSingle(),
    admin
      .from("audit_log")
      .select("details")
      .eq("entity", "lesson_content")
      .eq("entity_id", partId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (!part) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  const isAdmin = profile?.role === "admin";
  if (!part.is_free_preview && !isAdmin) {
    const { data: purchase } = await admin
      .from("course_purchases")
      .select("id, expires_at")
      .eq("user_id", user.id)
      .eq("course_id", part.course_id)
      .eq("status", "active")
      .maybeSingle();

    const valid = Boolean(
      purchase && (!purchase.expires_at || new Date(purchase.expires_at).getTime() > Date.now())
    );
    if (!valid) {
      return NextResponse.json({ error: "Premium course access required." }, { status: 403 });
    }
  }

  const studentName = sanitizeAscii(profile?.name || user.email?.split("@")[0] || "Student");
  const studentPhone = sanitizeAscii(profile?.phone || user.email || user.id.slice(0, 8));
  const watermarkText = `InstantKA Licensed to ${studentName} | ${studentPhone}`;

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const details = (contentRow?.details || {}) as {
    monthTag?: string;
    topicTag?: string;
    paragraphs?: string;
    flashcards?: { front: string; back: string; hook?: string }[];
    mcqs?: { question: string; options: string[]; correctIndex: number; explanation?: string }[];
  };

  let page = pdfDoc.addPage([595, 842]); // A4
  let y = 785;

  const stampWatermark = (p: typeof page) => {
    p.drawText(watermarkText, {
      x: 75,
      y: 260,
      size: 18,
      font: fontBold,
      color: rgb(0.75, 0.78, 0.85),
      opacity: 0.32,
      rotate: degrees(35),
    });
    p.drawText(watermarkText, {
      x: 75,
      y: 520,
      size: 18,
      font: fontBold,
      color: rgb(0.75, 0.78, 0.85),
      opacity: 0.28,
      rotate: degrees(35),
    });
    p.drawText(`Protected Copy • ${studentPhone} • instantka.com`, {
      x: 45,
      y: 24,
      size: 9,
      font: fontRegular,
      color: rgb(0.45, 0.48, 0.55),
    });
  };

  const ensureSpace = (needed = 24) => {
    if (y - needed < 56) {
      stampWatermark(page);
      page = pdfDoc.addPage([595, 842]);
      y = 790;
    }
  };

  // Header Banner
  page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.08, 0.11, 0.37) });
  page.drawText("InstantKA — Protected Study Notes", {
    x: 45,
    y: 806,
    size: 11,
    font: fontBold,
    color: rgb(0.79, 0.95, 0.41),
  });
  page.drawText(sanitizeAscii(part.title_en || "2026 Current Affairs Lesson").slice(0, 68), {
    x: 45,
    y: 780,
    size: 17,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  y = 730;
  if (details.monthTag || details.topicTag) {
    page.drawText(
      sanitizeAscii(`Category: ${details.topicTag || "Current Affairs"} | Month: ${details.monthTag || "2026"}`),
      { x: 45, y, size: 10, font: fontBold, color: rgb(0.15, 0.39, 0.92) }
    );
    y -= 24;
  }

  // Written Paragraphs
  const notesText =
    details.paragraphs?.trim() ||
    `Key revision notes for ${part.title_en}.\nReview the paired HD video lesson and swipeable Slide E-Book inside your InstantKA Student Dashboard for full exam coverage.`;

  page.drawText("Lesson Summary & Key Notes", {
    x: 45,
    y,
    size: 13,
    font: fontBold,
    color: rgb(0.08, 0.11, 0.37),
  });
  y -= 20;

  for (const line of wrapText(sanitizeAscii(notesText), 84)) {
    ensureSpace(18);
    if (line) {
      page.drawText(line, { x: 45, y, size: 10.5, font: fontRegular, color: rgb(0.12, 0.14, 0.2) });
    }
    y -= 16;
  }

  // Flashcards Section
  if (Array.isArray(details.flashcards) && details.flashcards.length > 0) {
    y -= 12;
    ensureSpace(40);
    page.drawText("Key Flashcards & Memory Hooks", {
      x: 45,
      y,
      size: 13,
      font: fontBold,
      color: rgb(0.08, 0.11, 0.37),
    });
    y -= 20;
    for (const fc of details.flashcards) {
      ensureSpace(46);
      page.drawText(sanitizeAscii(`• ${fc.front}: ${fc.back}`).slice(0, 92), {
        x: 45,
        y,
        size: 10.5,
        font: fontBold,
        color: rgb(0.1, 0.12, 0.18),
      });
      y -= 15;
      if (fc.hook) {
        page.drawText(sanitizeAscii(`  Hook: ${fc.hook}`).slice(0, 92), {
          x: 45,
          y,
          size: 9.5,
          font: fontRegular,
          color: rgb(0.15, 0.39, 0.92),
        });
        y -= 16;
      }
    }
  }

  // Practice MCQs Section
  if (Array.isArray(details.mcqs) && details.mcqs.length > 0) {
    y -= 12;
    ensureSpace(40);
    page.drawText("Practice Questions & Answers", {
      x: 45,
      y,
      size: 13,
      font: fontBold,
      color: rgb(0.08, 0.11, 0.37),
    });
    y -= 20;
    details.mcqs.forEach((q, idx) => {
      ensureSpace(50);
      page.drawText(sanitizeAscii(`Q${idx + 1}. ${q.question}`).slice(0, 92), {
        x: 45,
        y,
        size: 10.5,
        font: fontBold,
        color: rgb(0.1, 0.12, 0.18),
      });
      y -= 15;
      const ans = q.options[q.correctIndex] || "";
      page.drawText(sanitizeAscii(`Answer: ${ans}${q.explanation ? ` — ${q.explanation}` : ""}`).slice(0, 95), {
        x: 52,
        y,
        size: 9.5,
        font: fontRegular,
        color: rgb(0.06, 0.45, 0.3),
      });
      y -= 18;
    });
  }

  stampWatermark(page);

  const bytes = await pdfDoc.save();
  const safeSlug = (part.title_en || "lesson-notes")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="instantka-${safeSlug}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
