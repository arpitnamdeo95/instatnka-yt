import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLiveCourse } from "@/lib/queries/course";

export async function GET() {
  const { configured, course } = await fetchLiveCourse();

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
  } | null = null;

  if (configured && course) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const admin = createAdminClient();
        const [{ data: profileRow }, { data: purchaseRow }, { data: progRows }, { data: noteRows }] =
          await Promise.all([
            admin
              .from("profiles")
              .select("id, full_name, phone, role")
              .eq("id", user.id)
              .single(),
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
              .from("part_progress")
              .select("*")
              .eq("user_id", user.id),
            admin
              .from("part_notes")
              .select("part_id, note_text, updated_at")
              .eq("user_id", user.id),
          ]);

        userProfile = {
          id: user.id,
          name: profileRow?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Student",
          email: user.email || "",
          phone: profileRow?.phone || null,
          role: profileRow?.role || "student",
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
  });
}
