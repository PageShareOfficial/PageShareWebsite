'use client';

import AnalystStatsSection from '@/components/app/predictions/AnalystStatsSection';
import ErrorState from '@/components/app/common/ErrorState';
import LeaderboardSection from '@/components/app/predictions/leaderboard/LeaderboardSection';
import SavedAnalystsSection from '@/components/app/predictions/SavedAnalystsSection';
import { useAuth } from '@/contexts/AuthContext';
import { usePredictionsDashboardData } from '@/hooks/predictions/usePredictionsDashboardData';
import { usePredictionsDashboardFlags } from '@/hooks/predictions/usePredictionsDashboardFlags';
import { usePredictionsView } from '@/hooks/predictions/usePredictionsView';
import { useOnlineStatus } from '@/hooks/common/useOnlineStatus';

export default function PredictionsDashboard() {
  const { variant, isResolving } = usePredictionsView();
  const flags = usePredictionsDashboardFlags(variant);
  const { session, backendUser } = useAuth();
  const isSignedIn = Boolean(session);
  const isOnline = useOnlineStatus();
  const showOwnStats =
    isSignedIn && (variant === 'analyst' || (variant === 'free' && !isResolving));

  const {
    leaderboard,
    analystScore,
    isLeaderboardLoading,
    isLeaderboardLoadingMore,
    isAnalystScoreLoading,
    leaderboardError,
    analystScoreError,
    hasMoreLeaderboard,
    loadMoreLeaderboard,
    retryLeaderboard,
    retryAnalystScore,
  } = usePredictionsDashboardData({ loadAnalystScore: showOwnStats });

  const showAnalystStatsLoading = showOwnStats && !analystScore && !analystScoreError;
  const showLeaderboardHeading = flags.showLeaderboardHeading;
  const showSavedAnalystsBlock =
    isSignedIn &&
    (flags.showSavedAnalysts || (isResolving && variant === 'investor'));

  return (
    <div className="space-y-6">
      {showOwnStats && (
        <>
          {analystScoreError && !isAnalystScoreLoading ? (
            <ErrorState
              title="Could not load your stats"
              message={analystScoreError}
              onRetry={retryAnalystScore}
              retryDisabled={!isOnline}
            />
          ) : analystScore && !showAnalystStatsLoading ? (
            <AnalystStatsSection score={analystScore} />
          ) : (
            <AnalystStatsSection isLoading />
          )}
        </>
      )}
      {showSavedAnalystsBlock && (
        <SavedAnalystsSection isEntitlementResolving={isResolving} />
      )}

      {leaderboardError && !isLeaderboardLoading ? (
        <ErrorState
          title="Could not load leaderboard"
          message={leaderboardError}
          onRetry={retryLeaderboard}
          retryDisabled={!isOnline}
        />
      ) : (
        <LeaderboardSection
          entries={leaderboard}
          isLoading={isLeaderboardLoading}
          showHeading={showLeaderboardHeading}
          showAnalytics={flags.showLeaderboardAnalytics}
          showSaveAnalyst={flags.showLeaderboardSaveAnalyst}
          analyticsOpensOwnPage={flags.analyticsOpensOwnPage}
          maskIdentity={flags.maskLeaderboardIdentity}
          viewerHandle={backendUser?.username}
          settledCount={
            showOwnStats ? analystScore?.resolvedCount30d : null
          }
          hasMore={hasMoreLeaderboard}
          isLoadingMore={isLeaderboardLoadingMore}
          onLoadMore={() => void loadMoreLeaderboard()}
          loadMoreDisabled={!isOnline}
        />
      )}
    </div>
  );
}
