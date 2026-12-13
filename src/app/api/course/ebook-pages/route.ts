import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function makeDemoSlideSvg(pageNum: number, partTitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1050" viewBox="0 0 800 1050">
    <rect width="800" height="1050" fill="#FBF7EE"/>
    <rect x="28" y="28" width="744" height="994" rx="20" fill="none" stroke="#0D2E20" stroke-width="3"/>
    <rect x="28" y="28" width="744" height="96" rx="20" fill="#0D2E20"/>
    <text x="56" y="88" font-family="Georgia, serif" font-size="28" fill="#D4A024">InstantKA • 2026 Current Affairs E-Book</text>
    <text x="56" y="180" font-family="sans-serif" font-size="26" font-weight="bold" fill="#0D2E20">${partTitle.replace(/&/g, "&amp;")}</text>
    <text x="56" y="220" font-family="monospace" font-size="18" fill="#B91C1C">Revision Slide — Page ${pageNum}</text>
    <line x1="56" y1="245" x2="744" y2="245" stroke="#D4A024" stroke-width="2"/>
    <text x="56" y="310" font-family="sans-serif" font-size="22" fill="#16241D">• Key Point 1: Constitutional &amp; National Appointments covered in Part ${pageNum}.</text>
    <text x="56" y="370" font-family="sans-serif" font-size="22" fill="#16241D">• Key Point 2: Important Articles, Committees &amp; Statutory Bodies.</text>
    <text x="56" y="430" font-family="sans-serif" font-size="22" fill="#16241D">• Key Point 3: High-yield 1-liner facts for SSC, RRB &amp; State PSC.</text>
    <text x="56" y="490" font-family="sans-serif" font-size="22" fill="#16241D">• Memory Hook: Visual association &amp; year-end chronological recap.</text>
    <text x="400" y="980" text-anchor="middle" font-family="monospace" font-size="16" fill="#526159">Page ${pageNum} • Protected Slide Viewer (No Download)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function GET(req: NextRequest) {
  try {
    const partId = req.nextUrl.searchParams.get("partId") || "";
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      return NextResponse.json({
        pages: [1, 2, 3, 4].map((n) => ({
          pageNumber: n,
          url: makeDemoSlideSvg(n, "2026 Current Affairs Summary"),
        })),
        watermarkLabel: "Demo Student • ****4321",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const [{ data: part }, { data: profile }, { data: pages }] = await Promise.all([
      admin
        .from("parts")
        .select("id, course_id, is_free_preview")
        .eq("id", partId)
        .maybeSingle(),
      admin
        .from("profiles")
        .select("name, phone, email, role")
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("ebook_pages")
        .select("*")
        .eq("part_id", partId)
        .order("page_number", { ascending: true }),
    ]);

    if (!part) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    if (!part.is_free_preview && profile?.role !== "admin") {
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
        return NextResponse.json({ error: "Course access required" }, { status: 403 });
      }
    }

    const signedPages = await Promise.all(
      (pages || []).map(async (p) => {
        const { data } = await admin.storage
          .from("ebooks")
          .createSignedUrl(p.storage_path, 300);
        return {
          pageNumber: p.page_number,
          url: data?.signedUrl || makeDemoSlideSvg(p.page_number, "Course E-Book"),
        };
      })
    );

    const tail = profile?.phone
      ? profile.phone.slice(-4)
      : (profile?.email || user.email || "0000").slice(0, 4);

    return NextResponse.json({
      pages:
        signedPages.length > 0
          ? signedPages
          : [1, 2, 3, 4].map((n) => ({
              pageNumber: n,
              url: makeDemoSlideSvg(n, "2026 Current Affairs Summary"),
            })),
      watermarkLabel: `${profile?.name || "Student"} • ****${tail}`,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load e-book pages" }, { status: 500 });
  }
}
