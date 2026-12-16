import crypto from "crypto";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export const MICROGK_ACCESS_COOKIE = "mgk_access";

function getSecret(): string {
  return (
    process.env.MICROGK_SESSION_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "microgk-dev-secret"
  );
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits.slice(-10);
}

export function createAccessCookieToken(phone: string, expiresAtIso: string): string {
  const cleanPhone = normalizeIndianPhone(phone);
  const payload = Buffer.from(JSON.stringify({ p: cleanPhone, e: expiresAtIso })).toString(
    "base64url"
  );
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAccessCookieToken(
  token: string | undefined | null
): { phone: string; expiresAt: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      p?: string;
      e?: string;
    };
    if (!decoded.p || !decoded.e) return null;
    if (new Date(decoded.e).getTime() <= Date.now()) return null;
    return { phone: decoded.p, expiresAt: decoded.e };
  } catch {
    return null;
  }
}

export async function getServerMicroGkAccess(): Promise<{
  hasFullAccess: boolean;
  phone: string | null;
  expiresAt: string | null;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MICROGK_ACCESS_COOKIE)?.value;
  const verified = verifyAccessCookieToken(token);
  if (!verified) {
    return { hasFullAccess: false, phone: null, expiresAt: null };
  }

  // Re-verify against Supabase if available
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("mgk_entitlements")
      .select("expires_at")
      .eq("phone", verified.phone)
      .eq("product_code", "full_access")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (!error && data?.expires_at) {
      return {
        hasFullAccess: true,
        phone: verified.phone,
        expiresAt: String(data.expires_at),
      };
    }
    if (!error && !data) {
      return { hasFullAccess: false, phone: null, expiresAt: null };
    }
  } catch {
    // If DB table not migrated yet, fall back to signed token validity
  }

  return {
    hasFullAccess: true,
    phone: verified.phone,
    expiresAt: verified.expiresAt,
  };
}

export async function grantEntitlementForOrder(params: {
  phone: string;
  anonId?: string | null;
  orderId?: string | null;
  includesTop500Addon?: boolean;
}): Promise<{ expiresAt: string }> {
  const cleanPhone = normalizeIndianPhone(params.phone);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

  try {
    const supabase = createAdminClient();
    const rows: Array<{
      phone: string;
      anon_id: string | null;
      product_code: "full_access" | "top500_ldc";
      starts_at: string;
      expires_at: string;
      order_id: string | null;
    }> = [
      {
        phone: cleanPhone,
        anon_id: params.anonId || null,
        product_code: "full_access",
        starts_at: now.toISOString(),
        expires_at: expiresAt,
        order_id: params.orderId || null,
      },
    ];

    if (params.includesTop500Addon) {
      rows.push({
        phone: cleanPhone,
        anon_id: params.anonId || null,
        product_code: "top500_ldc",
        starts_at: now.toISOString(),
        expires_at: expiresAt,
        order_id: params.orderId || null,
      });
    }

    await supabase
      .from("mgk_entitlements")
      .upsert(rows, { onConflict: "phone,product_code" });

    if (params.anonId) {
      await supabase
        .from("mgk_guests")
        .upsert(
          {
            anon_id: params.anonId,
            phone: cleanPhone,
            updated_at: now.toISOString(),
          },
          { onConflict: "anon_id" }
        );
    }
  } catch {
    // Ignore DB errors if migration not applied yet
  }

  return { expiresAt };
}
