const BOX_INTERVAL_DAYS: Record<number, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

/**
 * Computes next Leitner box (1..5) and next review timestamp.
 * Forgotten cards always return to Box 1.
 */
export function scheduleLeitnerReview(
  currentBox: number,
  knewIt: boolean,
  now: Date = new Date()
): { box: number; nextReviewAt: Date } {
  const nextBox = knewIt ? Math.min(5, Math.max(1, currentBox) + 1) : 1;
  const days = BOX_INTERVAL_DAYS[nextBox] ?? 1;
  const nextReviewAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return { box: nextBox, nextReviewAt };
}
