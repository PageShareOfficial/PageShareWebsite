'use client';

import { useCallback, useMemo } from 'react';
import type { MouseEvent } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { signedInLandingPath } from '@/constants/routes';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import {
  buildReturnPathFromLocation,
  isAuthRequiredPath,
  hrefWithoutHash,
  safeReturnPath,
} from '@/utils/auth/authGate';

/**
 * Opens the auth overlay for protected destinations without changing the browser URL.
 * Returns true when navigation was intercepted.
 */
export function useAuthGatedNavigation() {
  const { session, loading } = useAuth();
  const { openAuth } = useAuthOverlay();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPublicPath = useMemo(() => {
    if (isAuthRequiredPath(pathname)) {
      return signedInLandingPath();
    }
    return (
      buildReturnPathFromLocation(pathname, searchParams) ?? signedInLandingPath()
    );
  }, [pathname, searchParams]);

  const promptAuthForProtectedHref = useCallback(
    (href: string, event?: MouseEvent): boolean => {
      if (loading || session || !isAuthRequiredPath(href)) {
        return false;
      }
      event?.preventDefault();
      openAuth({
        view: 'signin',
        returnTo: safeReturnPath(hrefWithoutHash(href)),
        dismissTo: currentPublicPath,
      });
      return true;
    },
    [currentPublicPath, loading, openAuth, session],
  );

  return { promptAuthForProtectedHref };
}
