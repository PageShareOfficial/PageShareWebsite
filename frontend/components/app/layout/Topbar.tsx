'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu } from '@/constants/icons';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { useMobileAppMenu } from '@/contexts/MobileAppMenuContext';
import { useOnlineStatus } from '@/hooks/common/useOnlineStatus';
import { useOfflineOverlay } from '@/contexts/OfflineOverlayContext';
import { usePremiumOverlay } from '@/contexts/PremiumOverlayContext';
import { useSubscription } from '@/hooks/billing/useSubscription';
import { ROUTES, signedInLandingPath } from '@/constants/routes';

export default function Topbar() {
  const router = useRouter();
  const { session } = useAuth();
  const isGuest = !session;
  const { openAuth } = useAuthOverlay();
  const { toggleMenu } = useMobileAppMenu();
  const isOnline = useOnlineStatus();
  const { setShowOfflineOverlay } = useOfflineOverlay();
  const { openPremium } = usePremiumOverlay();
  const { isPremium, isLoading: isSubscriptionLoading } = useSubscription();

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

  return (
    <header className="md:hidden sticky top-0 z-40 border-b border-white/10 bg-black">
      <div className="px-4">
        <div className="flex h-16 items-center justify-between">
          <button
            type="button"
            onClick={toggleMenu}
            className="shrink-0 rounded-full p-2 text-white hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 items-center justify-center">
            <Link href={signedInLandingPath()} prefetch className="flex items-center">
              <Image
                src="/pageshare_final.png"
                alt="PageShare Logo"
                width={32}
                height={32}
                className="h-12 w-12 rounded-sm"
              />
            </Link>
          </div>

          <div className="shrink-0">
            {isGuest ? (
              <button
                type="button"
                onClick={() => openAuth({ view: 'signin' })}
                className="rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
              >
                Sign in
              </button>
            ) : (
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
                className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none"
              >
                {billingButtonLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
