'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { useLastPublicPath } from '@/hooks/auth/useLastPublicPath';
import {
  AUTH_PROMPT_QUERY_KEY,
  buildReturnPathFromLocation,
  isAuthRequiredPath,
  parseAuthPromptView,
} from '@/utils/auth/authGate';

/**
 * Guests who hit a protected URL get the auth overlay, then the address bar is restored to the
 * last public page so protected paths are not left visible while signed out.
 */
export default function AuthProtectedRouteHandler() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session, loading } = useAuth();
  const { openAuth } = useAuthOverlay();
  const lastPublicPathRef = useLastPublicPath();
  const promptedRef = useRef<string | null>(null);

  useEffect(() => {
    promptedRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (loading || session || !isAuthRequiredPath(pathname)) {
      return;
    }

    const signature = `${pathname}?${searchParams.toString()}`;
    if (promptedRef.current === signature) {
      return;
    }
    promptedRef.current = signature;

    const dismissTarget = lastPublicPathRef.current;
    openAuth({
      view: parseAuthPromptView(searchParams.get(AUTH_PROMPT_QUERY_KEY)) ?? 'signin',
      returnTo: buildReturnPathFromLocation(pathname, searchParams),
      dismissTo: dismissTarget,
    });
    router.replace(dismissTarget, { scroll: false });
  }, [
    lastPublicPathRef,
    loading,
    openAuth,
    pathname,
    router,
    searchParams,
    session,
  ]);

  return null;
}
