'use client';

import AvatarWithFallback from '@/components/app/common/AvatarWithFallback';
import { getLeaderboardRowPresentation } from '@/utils/predictions/leaderboardIdentity';
import {
  getPodiumBorderStyle,
  getPodiumRowClass,
  shouldHighlightOwnLeaderboardRow,
} from '@/utils/predictions/leaderboardStyles';
import LeaderboardAccuracyActions from '@/components/app/predictions/leaderboard/LeaderboardAccuracyActions';
import LeaderboardRankDisplay from '@/components/app/predictions/leaderboard/LeaderboardRankDisplay';
import LeaderboardTraderLink from '@/components/app/predictions/leaderboard/LeaderboardTraderLink';
import LeaderboardYouBadge from '@/components/app/predictions/leaderboard/LeaderboardYouBadge';
import type { LeaderboardEntry } from '@/types/predictions';
import { leaderboardDesktopWinRateColClass } from '@/components/app/predictions/leaderboard/leaderboardTableConstants';

interface LeaderboardDesktopTableProps {
  entries: LeaderboardEntry[];
  showAnalytics: boolean;
  showSaveAnalyst: boolean;
  analyticsOpensOwnPage: boolean;
  onAnalyticsUpgradeRequired: () => void;
  maskIdentity?: boolean;
  viewerHandle?: string | null;
}

export default function LeaderboardDesktopTable({
  entries,
  showAnalytics,
  showSaveAnalyst,
  analyticsOpensOwnPage,
  onAnalyticsUpgradeRequired,
  maskIdentity = false,
  viewerHandle = null,
}: LeaderboardDesktopTableProps) {
  return (
    <div className="hidden overflow-visible px-2 py-4 lg:block">
      <table className="w-full border-separate border-spacing-y-4 text-left text-sm">
        <colgroup>
          <col className="w-14" />
          <col className="min-w-[10rem]" />
          <col className="w-[11%]" />
          <col className="w-[11%]" />
          <col className="w-[11%]" />
          <col className={leaderboardDesktopWinRateColClass(showAnalytics, showSaveAnalyst)} />
        </colgroup>
        <thead>
          <tr className="border-b border-white/10 bg-white/4 text-xs uppercase tracking-wide text-gray-400">
            <th className="px-2 py-3 font-medium">Rank</th>
            <th className="px-2 py-3 font-medium">Analyst</th>
            <th className="whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums tracking-normal">
              Predictions
            </th>
            <th className="whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums tracking-normal">
              Correct
            </th>
            <th className="whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums tracking-normal">
              Pending
            </th>
            <th className="whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums tracking-normal">
              Win rate
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const { isOwnRow, maskThisRow, identity } = getLeaderboardRowPresentation(
              entry,
              maskIdentity,
              viewerHandle
            );
            const highlightOwn = shouldHighlightOwnLeaderboardRow(
              entry.rank,
              isOwnRow
            );
            const podiumBorderStyle = getPodiumBorderStyle(entry.rank, {
              highlightOwn,
            });
            const rowClass = getPodiumRowClass(entry.rank, { highlightOwn });
            return (
              <tr key={entry.handle}>
                <td
                  style={podiumBorderStyle}
                  className={`relative rounded-l-xl border-y-2 border-l-2 bg-black/65 px-2 py-3 pl-3 font-medium tabular-nums ${rowClass}`}
                >
                  {isOwnRow && <LeaderboardYouBadge rank={entry.rank} />}
                  <LeaderboardRankDisplay rank={entry.rank} />
                </td>
                <td
                  style={podiumBorderStyle}
                  className={`min-w-0 border-y-2 bg-black/65 px-2 py-3 ${rowClass}`}
                >
                  <div className="flex w-full min-w-0 items-center gap-2">
                    <AvatarWithFallback
                      src={identity.avatarSrc}
                      alt={identity.avatarAlt}
                      fallbackText={identity.avatarFallbackText}
                      size={36}
                      className="shrink-0"
                    />
                    <LeaderboardTraderLink
                      entry={entry}
                      maskIdentity={maskThisRow}
                      className="flex-1 min-w-0"
                    />
                  </div>
                </td>
                <td
                  style={podiumBorderStyle}
                  className={`border-y-2 bg-black/65 px-2 py-3 text-right tabular-nums text-gray-300 ${rowClass}`}
                >
                  {entry.predictionsCount}
                </td>
                <td
                  style={podiumBorderStyle}
                  className={`border-y-2 bg-black/65 px-2 py-3 text-right tabular-nums text-gray-400 ${rowClass}`}
                >
                  {entry.verifiedCount}
                </td>
                <td
                  style={podiumBorderStyle}
                  className={`border-y-2 bg-black/65 px-2 py-3 text-right tabular-nums text-gray-400 ${rowClass}`}
                >
                  {entry.pendingCount}
                </td>
                <td
                  style={podiumBorderStyle}
                  className={`rounded-r-xl border-y-2 border-r-2 bg-black/65 px-2 py-3 pr-3 text-right ${rowClass}`}
                >
                  <LeaderboardAccuracyActions
                    entry={entry}
                    showAnalytics={showAnalytics}
                    showSaveAnalyst={showSaveAnalyst}
                    analyticsOpensOwnPage={analyticsOpensOwnPage}
                    isOwnRow={isOwnRow}
                    onAnalyticsUpgradeRequired={onAnalyticsUpgradeRequired}
                    maskIdentity={maskThisRow}
                    layout="desktop"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
