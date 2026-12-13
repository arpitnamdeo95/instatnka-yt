import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveCourse, isSupabaseConfigured } from "@/lib/queries/course";

export async function GET(req: NextRequest) {
  const requestedCourseId = req.nextUrl.searchParams.get("courseId") || undefined;
  let progressMap: Record<
    string,
    { watchedSeconds: number; watchedPercent: number; completed: boolean; lastEbookPage: number; updatedAt?: string }
  > = {};
  let hasPurchased = false;
  let purchase: {
    id: string;
    amountInr: number;
    status: string;
    purchasedAt: string;
    expiresAt: string;
  } | null = null;
  let notesMap: Record<string, { noteText: string; updatedAt: string }> = {};
  let userProfile: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    referralCode: string | null;
    referredCount: number;
  } | null = null;
  let activeAnnouncement: {
    id: string;
    title: string;
    message: string;
    ctaLabel: string;
    ctaHref: string;
  } | null = null;
  let trial: {
    active: boolean;
    expired: boolean;
    daysLeft: number;
    hoursLeft: number;
    endsAt: string | null;
  } = {
    active: false,
    expired: false,
    daysLeft: 3,
    hoursLeft: 72,
    endsAt: null,
  };

  let allCourses: Array<{
    id: string;
    slug: string;
    title: string;
    subtitle: string;
    priceInr: number;
    originalPriceInr: number;
    partsCount: number;
    owned: boolean;
  }> = [];

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      course: null,
      hasPurchased,
      purchase,
      progressMap,
      notesMap,
      userProfile,
      activeAnnouncement,
      trial,
      allCourses,
    });
  }

  const admin = createAdminClient();
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore.getAll().some((c) => c.name.startsWith("sb-"));

  // Parallelize all public catalog & optional auth lookup in a single batch
  const [
    { configured, course },
    annRes,
    coursesRes,
    partsRes,
    authUserRes,
  ] = await Promise.all([
    fetchLiveCourse(requestedCourseId),
    admin
      .from("audit_log")
      .select("id, action, details")
      .eq("entity", "announcement")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    admin
      .from("courses")
      .select("id, slug, title_en, description_en, price_paise, original_price_paise")
      .eq("published", true)
      .order("created_at", { ascending: true }),
    admin.from("parts").select("id, course_id"),
    hasAuthCookie
      ? createClient().then((s) => s.auth.getUser()).catch(() => ({ data: { user: null } }))
      : Promise.resolve({ data: { user: null } }),
  ]);

  if (configured && course) {
    try {
      const latestAnn = annRes.data;
      if (
        latestAnn &&
        latestAnn.action === "publish_announcement" &&
        latestAnn.details?.active !== false &&
        latestAnn.details?.title
      ) {
        activeAnnouncement = {
          id: latestAnn.id,
          title: String(latestAnn.details.title),
          message: String(latestAnn.details.message || ""),
          ctaLabel: String(latestAnn.details.ctaLabel || ""),
          ctaHref: String(latestAnn.details.ctaHref || "/course"),
        };
      }

      const partsByCourse = new Map<string, number>();
      for (const p of partsRes.data || []) {
        partsByCourse.set(p.course_id, (partsByCourse.get(p.course_id) || 0) + 1);
      }

      allCourses = (coursesRes.data || []).map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title_en,
        subtitle: c.description_en || "",
        priceInr: Math.round((c.price_paise || 0) / 100),
        originalPriceInr: Math.round((c.original_price_paise || 0) / 100),
        partsCount: partsByCourse.get(c.id) || 0,
        owned: false,
      }));

      const user = authUserRes.data.user;

      if (user) {
        const [
          { data: profileRow },
          { count: referredCount },
          { data: purchaseRow },
          { data: allUserPurchases },
          { data: progRows },
          { data: noteRows },
        ] = await Promise.all([
          admin
            .from("profiles")
            .select("id, name, phone, role, referral_code")
            .eq("id", user.id)
            .single(),
          admin
            .from("profiles")
            .select("id", { count: "exact", head: true })
            .eq("referred_by", user.id),
          admin
            .from("course_purchases")
            .select("id, amount_paise, status, created_at, expires_at")
            .eq("user_id", user.id)
            .eq("course_id", course.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          admin
            .from("course_purchases")
            .select("course_id, expires_at")
            .eq("user_id", user.id)
            .eq("status", "active"),
          admin.from("part_progress").select("*").eq("user_id", user.id),
          admin
            .from("part_notes")
            .select("part_id, note_text, updated_at")
            .eq("user_id", user.id),
        ]);

        userProfile = {
          id: user.id,
          name: profileRow?.name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Student",
          email: user.email || "",
          phone: profileRow?.phone || null,
          role: profileRow?.role || "student",
          referralCode: profileRow?.referral_code || `IKA-${user.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
          referredCount: referredCount || 0,
        };

        if (purchaseRow) {
          const notExpired = !purchaseRow.expires_at || new Date(purchaseRow.expires_at).getTime() > Date.now();
          hasPurchased = notExpired || userProfile.role === "admin";
          purchase = {
            id: purchaseRow.id,
            amountInr: Math.round((purchaseRow.amount_paise || 0) / 100),
            status: purchaseRow.status,
            purchasedAt: purchaseRow.created_at,
            expiresAt: purchaseRow.expires_at,
          };
        } else if (userProfile.role === "admin") {
          hasPurchased = true;
        }

        const ownedCourseIds = new Set(
          (allUserPurchases || [])
            .filter((p) => !p.expires_at || new Date(p.expires_at).getTime() > Date.now())
            .map((p) => p.course_id)
        );
        allCourses = allCourses.map((c) => ({
          ...c,
          owned: userProfile?.role === "admin" || ownedCourseIds.has(c.id),
        }));

        const createdMs = user.created_at ? new Date(user.created_at).getTime() : Date.now();
        const trialEndsMs = createdMs + 3 * 24 * 60 * 60 * 1000;
        const remainingMs = Math.max(0, trialEndsMs - Date.now());
        trial = {
          active: !hasPurchased && remainingMs > 0,
          expired: !hasPurchased && remainingMs <= 0,
          daysLeft: Math.ceil(remainingMs / (24 * 60 * 60 * 1000)),
          hoursLeft: Math.ceil(remainingMs / (60 * 60 * 1000)),
          endsAt: new Date(trialEndsMs).toISOString(),
        };

        progressMap = Object.fromEntries(
          (progRows || []).map((r) => [
            r.part_id,
            {
              watchedSeconds: r.watched_seconds || 0,
              watchedPercent: r.watched_percent || 0,
              completed: Boolean(r.completed),
              lastEbookPage: r.last_ebook_page || 1,
              updatedAt: r.updated_at,
            },
          ])
        );

        notesMap = Object.fromEntries(
          (noteRows || [])
            .filter((n) => n.note_text && n.note_text.trim().length > 0)
            .map((n) => [
              n.part_id,
              {
                noteText: n.note_text,
                updatedAt: n.updated_at,
              },
            ])
        );
      }
    } catch {
      // ignore unauthenticated lookup errors
    }
  }

  return NextResponse.json({
    configured,
    course,
    hasPurchased,
    purchase,
    progressMap,
    notesMap,
    userProfile,
    activeAnnouncement,
    trial,
    allCourses,
  });
}
