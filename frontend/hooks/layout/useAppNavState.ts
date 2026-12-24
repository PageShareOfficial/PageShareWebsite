'use client';

import { useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useCurrentUser } from '@/hooks/user/useCurrentUser';
import { profilePath, ROUTES } from '@/constants/routes';

export function useAppNavState() {
  const pathname = usePathname();
  const { currentUser } = useCurrentUser();
  const hasProfile = Boolean(currentUser?.handle);
  const profileHref = hasProfile ? profilePath(currentUser.handle) : '#';

  const isProfileRouteActive = useCallback(
    (handle: string) => {
      const base = profilePath(handle);
      return pathname === base || pathname.startsWith(`${base}/`);
    },
    [pathname],
  );

  const isNavActive = useCallback(
    (href: string, navName?: string) => {
      if (href === '#') {
        return false;
      }
      if (navName === 'Profile') {
        return hasProfile && isProfileRouteActive(currentUser.handle);
      }
      if (href === ROUTES.settings) {
        return pathname === ROUTES.settings || pathname.startsWith(`${ROUTES.settings}/`);
      }
      return pathname === href;
    },
    [pathname, hasProfile, isProfileRouteActive, currentUser.handle],
  );

  return { profileHref, hasProfile, isNavActive };
}
