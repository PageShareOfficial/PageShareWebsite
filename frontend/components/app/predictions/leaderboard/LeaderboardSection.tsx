'use client';

import { useState } from 'react';
import { MdLeaderboard } from '@/constants/icons';
import ViewAnalystAnalyticsUpgradeModal from '@/components/app/modals/ViewAnalystAnalyticsUpgradeModal';
import LeaderboardDesktopTable from '@/components/app/predictions/leaderboard/LeaderboardDesktopTable';
import LeaderboardFooter from '@/components/app/predictions/leaderboard/LeaderboardFooter';
import LeaderboardMobileRow from '@/components/app/predictions/leaderboard/LeaderboardMobileRow';
import LeaderboardSectionSkeleton from '@/components/app/predictions/leaderboard/LeaderboardSectionSkeleton';
import LeaderboardSettledTable from '@/components/app/predictions/leaderboard/LeaderboardSettledTable';
import SettledRankProgress from '@/components/app/predictions/SettledRankProgress';
import type { LeaderboardEntry } from '@/types/predictions';
import { needsSettledCallsToRank } from '@/utils/predictions/leaderboardEligibility';

interface LeaderboardSectionProps {
  entries: LeaderboardEntry[];
  showHeading: boolean;
  showAnalytics: boolean;
  showSaveAnalyst: boolean;
  analyticsOpensOwnPage: boolean;
  maskIdentity?: boolean;
  viewerHandle?: string | null;
  /** Viewer's settled calls in the ranking window. Omitted for investors. */
  settledCount?: number | null;
  isLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  loadMoreDisabled?: boolean;
}

interface RankedLeaderboardProps {
  entries: LeaderboardEntry[];
  showAnalytics: boolean;
  showSaveAnalyst: boolean;
  analyticsOpensOwnPage: boolean;
  maskIdentity: boolean;
  viewerHandle: string | null;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore?: () => void;
  loadMoreDisabled: boolean;
  onAnalyticsUpgradeRequired: () => void;
}

function RankedLeaderboard({
  entries,
  showAnalytics,
  showSaveAnalyst,
  analyticsOpensOwnPage,
  maskIdentity,
  viewerHandle,
  hasMore,
  isLoadingMore,
  onLoadMore,
  loadMoreDisabled,
  onAnalyticsUpgradeRequired,
}: RankedLeaderboardProps) {
  return (
    <>
      <div className="space-y-4 overflow-visible px-3 py-4 lg:hidden">
        {entries.map((entry) => (
          <LeaderboardMobileRow
            key={`mobile-${entry.handle}`}
            entry={entry}
            showAnalytics={showAnalytics}
            showSaveAnalyst={showSaveAnalyst}
            analyticsOpensOwnPage={analyticsOpensOwnPage}
            onAnalyticsUpgradeRequired={onAnalyticsUpgradeRequired}
            maskIdentity={maskIdentity}
            viewerHandle={viewerHandle}
          />
        ))}
      </div>
      <LeaderboardDesktopTable
        entries={entries}
        showAnalytics={showAnalytics}
        showSaveAnalyst={showSaveAnalyst}
        analyticsOpensOwnPage={analyticsOpensOwnPage}
        onAnalyticsUpgradeRequired={onAnalyticsUpgradeRequired}
        maskIdentity={maskIdentity}
        viewerHandle={viewerHandle}
      />
      <LeaderboardFooter
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={onLoadMore}
        loadMoreDisabled={loadMoreDisabled}
      />
    </>
  );
}

function LeaderboardEmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-8 text-center">
      <MdLeaderboard className="h-6 w-6 text-amber-400/80" aria-hidden />
      <p className="text-sm text-gray-400">
        No ranked analysts yet. Analyst subscribers will appear here once they submit
        predictions.
      </p>
    </div>
  );
}

export default function LeaderboardSection({
  entries,
  showHeading,
  showAnalytics,
  showSaveAnalyst,
  analyticsOpensOwnPage,
  maskIdentity = false,
  viewerHandle = null,
  settledCount = null,
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  loadMoreDisabled = false,
}: LeaderboardSectionProps) {
  const [isAnalyticsUpgradeOpen, setIsAnalyticsUpgradeOpen] = useState(false);
  const openAnalyticsUpgrade = () => setIsAnalyticsUpgradeOpen(true);
  const showSettledProgress = needsSettledCallsToRank(settledCount);
  const showSettledTable = showSettledProgress && !isLoading && entries.length === 0;

  return (
    <div className="space-y-3">
      {showHeading && (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <MdLeaderboard className="h-5 w-5 text-amber-400/90" aria-hidden />
            Leaderboard
          </h2>
        </div>
      )}

      <div className="overflow-visible rounded-xl border border-white/10">
        {showSettledProgress && !showSettledTable ? (
          <div className="border-b border-white/10 px-3 py-3">
            <SettledRankProgress settledCount={settledCount ?? 0} />
          </div>
        ) : null}
        {isLoading ? (
          <LeaderboardSectionSkeleton />
        ) : showSettledTable ? (
          <LeaderboardSettledTable settledCount={settledCount ?? 0} />
        ) : entries.length === 0 ? (
          <LeaderboardEmptyState />
        ) : (
          <RankedLeaderboard
            entries={entries}
            showAnalytics={showAnalytics}
            showSaveAnalyst={showSaveAnalyst}
            analyticsOpensOwnPage={analyticsOpensOwnPage}
            maskIdentity={maskIdentity}
            viewerHandle={viewerHandle}
            hasMore={hasMore && !isLoading}
            isLoadingMore={isLoadingMore}
            onLoadMore={onLoadMore}
            loadMoreDisabled={loadMoreDisabled}
            onAnalyticsUpgradeRequired={openAnalyticsUpgrade}
          />
        )}
      </div>
      <ViewAnalystAnalyticsUpgradeModal
        isOpen={isAnalyticsUpgradeOpen}
        onClose={() => setIsAnalyticsUpgradeOpen(false)}
      />
    </div>
  );
}
