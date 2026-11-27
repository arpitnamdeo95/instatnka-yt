import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function requireAdmin(): Promise<{
  ok: true;
  adminId: string;
} | {
  ok: false;
  status: number;
  error: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return { ok: false, status: 403, error: "Forbidden: Admin access required" };
  }

  return { ok: true, adminId: user.id };
}

export async function logAdminAction(params: {
  adminId: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
}) {
  const admin = createAdminClient();
  await admin.from("audit_log").insert({
    admin_id: params.adminId,
    action: params.action,
    entity: params.entity,
    entity_id: params.entityId || null,
    details: params.details || {},
  });
}
