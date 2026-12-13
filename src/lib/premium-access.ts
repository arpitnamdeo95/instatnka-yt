import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Premium = admin OR any active, non-expired course purchase.
 * Used by server routes to enforce premium-only features (e.g. mock tests).
 */
export async function hasPremiumAccess(userId: string): Promise<boolean> {
  const admin = createAdminClient();
  const [{ data: profile }, { data: purchases }] = await Promise.all([
    admin.from("profiles").select("role").eq("id", userId).maybeSingle(),
    admin
      .from("course_purchases")
      .select("expires_at")
      .eq("user_id", userId)
      .eq("status", "active"),
  ]);

  if (profile?.role === "admin") return true;
  const now = Date.now();
  return (purchases || []).some((p) => !p.expires_at || new Date(p.expires_at).getTime() > now);
}
