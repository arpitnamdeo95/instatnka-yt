/**
 * Startup & Environment Safety Guard (Prompt 2).
 * Prevents running production with test keys, missing secrets, or demo database rows.
 */
export interface EnvCheckResult {
  ok: boolean;
  errors: string[];
}

export function validateProductionEnv(
  env: Record<string, string | undefined> = process.env
): EnvCheckResult {
  if (env.NODE_ENV !== "production") {
    return { ok: true, errors: [] };
  }

  const errors: string[] = [];

  if (!env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project")) {
    errors.push("Missing or placeholder NEXT_PUBLIC_SUPABASE_URL in production.");
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    errors.push("Missing SUPABASE_SERVICE_ROLE_KEY in production.");
  }
  if (env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith("rzp_test_")) {
    errors.push("Razorpay test key (rzp_test_) cannot be used in production.");
  }
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    errors.push("Missing RAZORPAY_WEBHOOK_SECRET in production.");
  }

  return { ok: errors.length === 0, errors };
}

export function assertNoDemoRowsInProduction(
  rows: Array<{ is_demo?: boolean }>,
  nodeEnv: string | undefined = process.env.NODE_ENV
): void {
  if (nodeEnv === "production" && rows.some((r) => r.is_demo === true)) {
    throw new Error("SECURITY/DATA INTEGRITY ERROR: Demo rows (is_demo=true) detected in production.");
  }
}
