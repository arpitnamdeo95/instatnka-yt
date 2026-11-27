export interface AccessProfile {
  role: "student" | "admin";
  trial_ends_at: string | Date;
}

export interface AccessSubscription {
  is_active: boolean;
  starts_at: string | Date;
  ends_at: string | Date;
}

/**
 * Shared business logic helper for checking if a user has premium access.
 * Mirrors the Postgres RLS function `check_user_has_access`.
 */
export function hasAccess(
  profile: AccessProfile | null | undefined,
  subscriptions: AccessSubscription[] = [],
  now: Date = new Date()
): boolean {
  if (!profile) return false;
  if (profile.role === "admin") return true;

  const trialEnd = new Date(profile.trial_ends_at);
  if (now.getTime() < trialEnd.getTime()) {
    return true;
  }

  return subscriptions.some((sub) => {
    if (!sub.is_active) return false;
    const start = new Date(sub.starts_at).getTime();
    const end = new Date(sub.ends_at).getTime();
    const current = now.getTime();
    return current >= start && current <= end;
  });
}

export const MAX_ACTIVE_DEVICES = 2;

export function canRegisterDevice(
  existingDeviceHashes: string[],
  incomingDeviceHash: string
): { allowed: boolean; reason?: "LIMIT_REACHED" } {
  if (existingDeviceHashes.includes(incomingDeviceHash)) {
    return { allowed: true };
  }
  if (existingDeviceHashes.length >= MAX_ACTIVE_DEVICES) {
    return { allowed: false, reason: "LIMIT_REACHED" };
  }
  return { allowed: true };
}
