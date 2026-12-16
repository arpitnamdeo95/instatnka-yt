import crypto from "crypto";
import { cookies } from "next/headers";

export const MICROGK_ADMIN_COOKIE = "mgk_admin_session";

function getAdminPassword(): string {
  return process.env.MICROGK_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "microgk-admin-2026";
}

function getSigningSecret(): string {
  return (
    process.env.MICROGK_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    getAdminPassword()
  );
}

export function createAdminSessionToken(): string {
  const issuedAt = String(Date.now());
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`mgk-admin:${issuedAt}`)
    .digest("hex");
  return `${issuedAt}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token || !token.includes(".")) return false;
  const [issuedAt, sig] = token.split(".");
  if (!issuedAt || !sig) return false;
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`mgk-admin:${issuedAt}`)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyAdminPassword(password: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isMicroGkAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MICROGK_ADMIN_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}
