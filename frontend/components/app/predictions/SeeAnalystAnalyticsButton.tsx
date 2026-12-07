'use client';

import { useRouter } from 'next/navigation';
import { ChartColumn, Lock } from '@/constants/icons';
import { useOnlineStatus } from '@/hooks/common/useOnlineStatus';
import { getAnalyticsPath } from '@/constants/routes';

interface SeeAnalystAnalyticsButtonProps {
  displayName: string;
  handle: string;
  className?: string;
  /** The viewer's own leaderboard row opens /analytics. */
  openOwnAnalytics?: boolean;
  requiresUpgrade?: boolean;
  onUpgradeRequired?: () => void;
}

export default function SeeAnalystAnalyticsButton({
  displayName,
  handle,
  className = '',
  openOwnAnalytics = false,
  requiresUpgrade = false,
  onUpgradeRequired,
}: SeeAnalystAnalyticsButtonProps) {
  const router = useRouter();
  const isOnline = useOnlineStatus();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!isOnline) {
      return;
    }
    if (requiresUpgrade) {
      onUpgradeRequired?.();
      return;
    }
    const path = openOwnAnalytics ? getAnalyticsPath() : getAnalyticsPath(handle);
    router.push(path);
  };

  const actionLabel = requiresUpgrade
    ? 'Unlock who these analysts are'
    : openOwnAnalytics
      ? 'View your analytics'
      : `View ${displayName}'s analytics`;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!isOnline}
      aria-label={
        !isOnline
          ? 'Connect to the internet to view analytics'
          : actionLabel
      }
      title={!isOnline ? 'Connect to the internet to continue' : actionLabel}
      className={
        requiresUpgrade
          ? `relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/10 text-emerald-300 transition-colors hover:border-emerald-300/60 hover:bg-emerald-500/15 hover:text-emerald-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none ${className}`
          : `flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-gray-300 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none ${className}`
      }
    >
      <ChartColumn className="h-5 w-5" aria-hidden />
      {requiresUpgrade && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black/80 bg-emerald-400 text-black">
          <Lock className="h-2 w-2" strokeWidth={3} aria-hidden />
        </span>
      )}
    </button>
  );
}
