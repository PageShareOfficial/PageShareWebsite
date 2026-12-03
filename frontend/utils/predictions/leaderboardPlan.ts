import type { PlanId } from '@/types/billing';
import type { LeaderboardEntry } from '@/types/predictions';

export function getLeaderboardPlanId(entry: LeaderboardEntry): PlanId | undefined {
  return entry.subscriptionPlanId;
}
