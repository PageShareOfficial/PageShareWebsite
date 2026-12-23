'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { signedInLandingPath } from '@/constants/routes';
import { useAuth } from '@/contexts/AuthContext';
import {
  buildReturnPathFromLocation,
  isAuthRequiredPath,
} from '@/utils/auth/authGate';

/**
 * Remembers the last URL a guest can stay on without signing in.
 * Used when dismissing the auth overlay after a protected-route attempt.
 */
export function useLastPublicPath(): MutableRefObject<string> {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { session, loading } = useAuth();
  const lastPublicPathRef = useRef<string>(signedInLandingPath());

  useEffect(() => {
    if (loading || session || isAuthRequiredPath(pathname)) {
      return;
    }
    const accessible = buildReturnPathFromLocation(pathname, searchParams);
    if (accessible) {
      lastPublicPathRef.current = accessible;
    }
  }, [loading, pathname, searchParams, session]);

  return lastPublicPathRef;
}
