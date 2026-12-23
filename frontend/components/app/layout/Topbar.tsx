'use client';

import Link from 'next/link';
import Image from 'next/image';
import { LogOut, Trash } from '@/constants/icons';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useClickOutside } from '@/hooks/common/useClickOutside';
import AvatarWithFallback from '@/components/app/common/AvatarWithFallback';
import AuthorBadges from '@/components/app/common/AuthorBadges';
import { useCurrentUser } from '@/hooks/user/useCurrentUser';
import { useAuth } from '@/contexts/AuthContext';
import { useOnlineStatus } from '@/hooks/common/useOnlineStatus';
import { useOfflineOverlay } from '@/contexts/OfflineOverlayContext';
import { usePremiumOverlay } from '@/contexts/PremiumOverlayContext';
import { useSubscription } from '@/hooks/billing/useSubscription';
import { ROUTES, settingsDeleteAccountPath, signedInLandingPath } from '@/constants/routes';

export default function Topbar() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const { currentUser } = useCurrentUser();
  const isOnline = useOnlineStatus();
  const { setShowOfflineOverlay } = useOfflineOverlay();
  const { openPremium } = usePremiumOverlay();
  const { isPremium, isLoading: isSubscriptionLoading } = useSubscription();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useClickOutside({
    ref: profileMenuRef,
    handler: () => setIsProfileMenuOpen(false),
    enabled: isProfileMenuOpen && Boolean(session),
  });

  if (!session) {
    return null;
  }

  const billingButtonLabel = isPremium ? 'Manage' : 'Upgrade';

  const handleBillingButtonClick = () => {
    if (!isOnline) {
      setShowOfflineOverlay(true);
      return;
    }
    if (isPremium) {
      router.push(ROUTES.billing);
      return;
    }
    if (isSubscriptionLoading) {
      return;
    }
    openPremium();
  };

  const isBillingButtonDisabled =
    !isOnline || (isSubscriptionLoading && !isPremium);

  const handleLogout = () => {
    signOut();
  };

  return (
    <header className="md:hidden sticky top-0 z-40 bg-black border-b border-white/10">
      <div className="px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left: Profile Image */}
          <div className="shrink-0 relative" ref={profileMenuRef}>
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center"
            >
              <AvatarWithFallback
                src={currentUser.avatar}
                alt={currentUser.displayName}
                size={32}
                className="w-8 h-8"
              />
            </button>

            {/* Profile Dropdown Menu */}
            {isProfileMenuOpen && (
              <div className="absolute top-full left-0 mt-2 bg-black border border-white/10 rounded-xl shadow-lg overflow-hidden z-50 min-w-[200px]">
                <div className="px-4 py-3 border-b border-white/10">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="font-semibold text-white text-sm truncate">
                      {currentUser.displayName}
                    </span>
                    <AuthorBadges
                      subscriptionPlanId={currentUser.subscriptionPlanId}
                      isAdmin={currentUser.isAdmin}
                    />
                  </div>
                  <div className="text-gray-400 text-xs">@{currentUser.handle}</div>
                </div>
                <Link
                  href={settingsDeleteAccountPath()}
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors text-left text-red-400 hover:text-red-300"
                >
                  <Trash className="w-4 h-4" />
                  <span className="text-sm">Delete account</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-white/5 transition-colors text-left border-t border-white/10"
                >
                  <LogOut className="w-4 h-4 text-gray-300" />
                  <span className="text-white text-sm">Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Center: App Logo */}
          <div className="flex-1 flex items-center justify-center">
            <Link href={signedInLandingPath()} prefetch={true} className="flex items-center">
              <Image
                src="/pageshare_final.png"
                alt="PageShare Logo"
                width={32}
                height={32}
                className="w-12 h-12 rounded-sm"
              />
            </Link>
          </div>

          {/* Right: Upgrade / Manage */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleBillingButtonClick}
              disabled={isBillingButtonDisabled}
              title={
                !isOnline
                  ? 'Connect to the internet to continue'
                  : isSubscriptionLoading && !isPremium
                    ? 'Loading subscription…'
                    : undefined
              }
              className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-gray-100 transition-colors text-sm disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed"
            >
              {billingButtonLabel}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

