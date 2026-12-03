import type { LeaderboardEntry } from '@/types/predictions';
import type { SavedAnalyst } from '@/types/savedAnalyst';
export function leaderboardEntryToSavedAnalyst(entry: LeaderboardEntry): SavedAnalyst {
  return {
    id: entry.handle,
    handle: entry.handle,
    displayName: entry.displayName,
    avatar: entry.avatar,
    subscriptionPlanId: entry.subscriptionPlanId,
  };
}
