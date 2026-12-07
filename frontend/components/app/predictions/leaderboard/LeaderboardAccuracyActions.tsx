import SeeAnalystAnalyticsButton from '@/components/app/predictions/SeeAnalystAnalyticsButton';
import SaveAnalystButton from '@/components/app/predictions/SaveAnalystButton';
import { getLeaderboardIdentity } from '@/utils/predictions/leaderboardIdentity';
import { leaderboardEntryToSavedAnalyst } from '@/utils/predictions/leaderboardToSavedAnalyst';
import type { LeaderboardEntry } from '@/types/predictions';

interface LeaderboardAccuracyActionsProps {
  entry: LeaderboardEntry;
  showAnalytics: boolean;
  showSaveAnalyst: boolean;
  analyticsOpensOwnPage: boolean;
  isOwnRow?: boolean;
  onAnalyticsUpgradeRequired?: () => void;
  maskIdentity?: boolean;
  layout?: 'mobile' | 'desktop';
}

export default function LeaderboardAccuracyActions({
  entry,
  showAnalytics,
  showSaveAnalyst,
  analyticsOpensOwnPage,
  isOwnRow = false,
  onAnalyticsUpgradeRequired,
  maskIdentity = false,
  layout = 'mobile',
}: LeaderboardAccuracyActionsProps) {
  const identity = getLeaderboardIdentity(entry, maskIdentity);
  const isDesktop = layout === 'desktop';

  return (
    <div
      className={
        isDesktop
          ? 'flex items-center justify-end gap-1.5'
          : 'flex shrink-0 items-center gap-3'
      }
    >
      <div className={isDesktop ? undefined : 'text-right'}>
        {!isDesktop && (
          <div className="text-[11px] uppercase tracking-wide text-gray-500">Win rate</div>
        )}
        <div
          className={`tabular-nums font-medium text-emerald-400 ${
            isDesktop ? 'text-emerald-400/90' : 'font-semibold'
          }`}
        >
          {entry.winRatePercent}%
        </div>
      </div>
      {showAnalytics && (
        <SeeAnalystAnalyticsButton
          displayName={identity.displayName}
          handle={identity.handle ?? entry.handle}
          className="shrink-0"
          openOwnAnalytics={analyticsOpensOwnPage && isOwnRow}
          requiresUpgrade={analyticsOpensOwnPage && !isOwnRow}
          onUpgradeRequired={onAnalyticsUpgradeRequired}
        />
      )}
      {showSaveAnalyst && entry.subscriptionPlanId === 'analyst' && (
        <SaveAnalystButton
          analyst={leaderboardEntryToSavedAnalyst(entry)}
          className="shrink-0"
        />
      )}
    </div>
  );
}
