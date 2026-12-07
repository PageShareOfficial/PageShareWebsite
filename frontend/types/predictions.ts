import type { PlanId } from '@/types/billing';

/** Leaderboard ranks Analyst subscribers who submit predictions. */
export type LeaderboardEntry = {
  rank: number;
  displayName: string;
  handle: string;
  score: number;
  winRatePercent: number;
  predictionsCount: number;
  verifiedCount: number;
  /** Predictions still open or awaiting verification. */
  pendingCount: number;
  /** Sum of closed-trade returns over the last 30 days, in percent. */
  netPnlPercent30d: number | null;
  avatar: string;
  subscriptionPlanId?: PlanId;
  /** From real display name when identity is redacted; for avatar fallback only. */
  avatarInitials?: string;
};

export type AnalystScoreSummary = {
  rank: number;
  winRatePercent: number;
  totalPredictions: number;
  /** Settled predictions inside the current 30-day ranking window. */
  resolvedCount30d: number;
};
