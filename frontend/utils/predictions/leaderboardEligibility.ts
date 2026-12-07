/** Must match backend MIN_LEADERBOARD_RESOLVED_30D. */
export const LEADERBOARD_SETTLED_MINIMUM = 5;

export function settledCallsTowardRank(settledCount: number): number {
  if (!Number.isFinite(settledCount) || settledCount <= 0) {
    return 0;
  }
  return Math.min(Math.floor(settledCount), LEADERBOARD_SETTLED_MINIMUM);
}

export function needsSettledCallsToRank(
  settledCount: number | null | undefined
): boolean {
  if (settledCount == null) {
    return false;
  }
  return settledCallsTowardRank(settledCount) < LEADERBOARD_SETTLED_MINIMUM;
}
