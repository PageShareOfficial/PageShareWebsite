import SettledRankProgress from '@/components/app/predictions/SettledRankProgress';
import LeaderboardFooter from '@/components/app/predictions/leaderboard/LeaderboardFooter';
import LeaderboardTableHead, {
  LEADERBOARD_COLUMN_COUNT,
} from '@/components/app/predictions/leaderboard/LeaderboardTableHead';

interface LeaderboardSettledTableProps {
  settledCount: number;
}

export default function LeaderboardSettledTable({
  settledCount,
}: LeaderboardSettledTableProps) {
  return (
    <>
      <div className="overflow-x-auto px-2 py-2">
        <table className="w-full border-separate border-spacing-y-4 text-left text-sm">
          <LeaderboardTableHead />
          <tbody>
            <tr>
              <td colSpan={LEADERBOARD_COLUMN_COUNT} className="px-3 py-8">
                <div className="flex w-full items-center justify-center">
                  <SettledRankProgress settledCount={settledCount} align="center" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <LeaderboardFooter />
    </>
  );
}
