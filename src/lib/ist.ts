const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Returns YYYY-MM-DD in India Standard Time (UTC+05:30).
 */
export function getIstDateString(date: Date = new Date()): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return ist.toISOString().slice(0, 10);
}

/**
 * Calculates updated IST streak when a student completes today's quiz.
 * Resets to 1 if more than 1 IST calendar day was missed.
 */
export function calculateNextStreak(
  currentStreak: number,
  longestStreak: number,
  lastActivityDate: string | null,
  todayIst: string = getIstDateString()
): { current: number; longest: number; lastActivityDate: string } {
  if (!lastActivityDate) {
    return {
      current: 1,
      longest: Math.max(1, longestStreak),
      lastActivityDate: todayIst,
    };
  }

  if (lastActivityDate === todayIst) {
    return {
      current: currentStreak,
      longest: longestStreak,
      lastActivityDate: todayIst,
    };
  }

  const lastMs = new Date(`${lastActivityDate}T00:00:00Z`).getTime();
  const todayMs = new Date(`${todayIst}T00:00:00Z`).getTime();
  const diffDays = Math.round((todayMs - lastMs) / (24 * 60 * 60 * 1000));

  const nextCurrent = diffDays === 1 ? currentStreak + 1 : 1;
  return {
    current: nextCurrent,
    longest: Math.max(longestStreak, nextCurrent),
    lastActivityDate: todayIst,
  };
}
