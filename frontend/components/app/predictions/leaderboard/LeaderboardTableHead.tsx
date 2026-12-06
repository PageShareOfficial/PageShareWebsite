export const LEADERBOARD_COLUMN_COUNT = 7;

const headerClass =
  'whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums tracking-normal';

export default function LeaderboardTableHead() {
  return (
    <thead>
      <tr className="border-b border-white/10 bg-white/4 text-xs uppercase tracking-wide text-gray-400">
        <th className="px-2 py-3 font-medium">Rank</th>
        <th className="px-2 py-3 font-medium">Analyst</th>
        <th className={headerClass} title="Total predictions">
          T
        </th>
        <th className={headerClass} title="Wins">
          W
        </th>
        <th className={headerClass} title="Pending">
          P
        </th>
        <th className={headerClass} title="30-day net return">
          P&L
        </th>
        <th className={headerClass}>Win rate</th>
      </tr>
    </thead>
  );
}
