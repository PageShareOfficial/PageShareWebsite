import type { PredictionsViewVariant } from '@/hooks/predictions/usePredictionsView';

export interface PredictionsDashboardFlags {
  showAnalystStats: boolean;
  showSavedAnalysts: boolean;
  showLeaderboardHeading: boolean;
  showLeaderboardAnalytics: boolean;
  showLeaderboardSaveAnalyst: boolean;
  /** Free users and analysts open their own scorecard, not another person's. */
  analyticsOpensOwnPage: boolean;
  maskLeaderboardIdentity: boolean;
}

export function usePredictionsDashboardFlags(
  variant: PredictionsViewVariant
): PredictionsDashboardFlags {
  return {
    showAnalystStats: variant !== 'investor',
    showSavedAnalysts: variant === 'investor',
    showLeaderboardHeading: true,
    showLeaderboardAnalytics: variant === 'investor',
    showLeaderboardSaveAnalyst: variant === 'investor',
    analyticsOpensOwnPage: variant !== 'investor',
    maskLeaderboardIdentity: variant === 'free' || variant === 'analyst',
  };
}
