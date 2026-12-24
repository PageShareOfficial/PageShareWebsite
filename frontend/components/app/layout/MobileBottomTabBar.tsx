'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MOBILE_BOTTOM_TABS } from '@/constants/mobileAppNav';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { useAuthGatedNavigation } from '@/hooks/auth/useAuthGatedNavigation';
import { useAppNavState } from '@/hooks/layout/useAppNavState';

export default function MobileBottomTabBar() {
  const router = useRouter();
  const { session } = useAuth();
  const isGuest = !session;
  const { openAuth } = useAuthOverlay();
  const { promptAuthForProtectedHref } = useAuthGatedNavigation();
  const { profileHref, hasProfile, isNavActive } = useAppNavState();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="App navigation"
    >
      <div className="flex h-16 max-w-full items-center justify-around">
        {MOBILE_BOTTOM_TABS.map((item) => {
          const Icon = item.icon;
          const href = item.isProfile ? profileHref : item.href;
          const isActive = isNavActive(href, item.name);

          return (
            <Link
              key={item.name}
              href={href}
              prefetch={item.prefetch !== false}
              onMouseEnter={
                item.isProfile && hasProfile
                  ? () => router.prefetch(profileHref)
                  : undefined
              }
              onClick={(event) => {
                if (item.isProfile && isGuest) {
                  event.preventDefault();
                  openAuth({ view: 'signin' });
                  return;
                }
                if (!item.isProfile && promptAuthForProtectedHref(item.href, event)) {
                  return;
                }
                if (item.isProfile && !hasProfile) {
                  event.preventDefault();
                }
              }}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center transition-colors ${
                isActive ? 'text-white' : 'text-gray-400'
              }`}
              aria-current={isActive ? 'page' : undefined}
              aria-disabled={item.isProfile && !hasProfile && !isGuest ? true : undefined}
            >
              <Icon className="mb-1 h-5 w-5 shrink-0" aria-hidden />
              <span className="truncate px-1 text-[10px] font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
