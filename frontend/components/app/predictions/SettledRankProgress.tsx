import {
  LEADERBOARD_SETTLED_MINIMUM,
  needsSettledCallsToRank,
  settledCallsTowardRank,
} from '@/utils/predictions/leaderboardEligibility';

interface SettledRankProgressProps {
  settledCount: number;
  align?: 'start' | 'center';
}

export default function SettledRankProgress({
  settledCount,
  align = 'start',
}: SettledRankProgressProps) {
  if (!needsSettledCallsToRank(settledCount)) {
    return null;
  }

  const filled = settledCallsTowardRank(settledCount);
  const minimum = LEADERBOARD_SETTLED_MINIMUM;
  const label = `${filled} of ${minimum} settled`;
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start';

  return (
    <div className={`flex flex-col ${alignClass}`}>
      <p className="text-sm text-gray-400">{label}</p>
      <div className="mt-2 flex gap-1.5" role="img" aria-label={label}>
        {Array.from({ length: minimum }, (_, index) => (
          <span
            key={index}
            data-filled={index < filled ? 'true' : 'false'}
            className={`h-4 w-4 rounded-sm ${
              index < filled ? 'bg-emerald-400' : 'bg-white/10'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
