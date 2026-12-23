'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { isAuthErrorCode, publicEntryPath, ROUTES } from '@/constants/routes';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { AUTH_ERROR_MESSAGES } from '@/utils/auth/authErrorMessages';
import {
  AUTH_PROMPT_QUERY_KEY,
  AUTH_RETURN_QUERY_KEY,
  buildReturnPathFromLocation,
  parseAuthPromptView,
} from '@/utils/auth/authGate';

const AUTH_QUERY_PATHS = new Set<string>([ROUTES.landing, publicEntryPath()]);

/** Opens AuthTabs from `?auth=` / `?error=` on the public entry path, then cleans the query. */
export default function AuthQueryHandler() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading } = useAuth();
  const { openAuth } = useAuthOverlay();
  const handledRef = useRef<string | null>(null);

  useEffect(() => {
    if (loading || session || !AUTH_QUERY_PATHS.has(pathname)) {
      return;
    }

    const authView = parseAuthPromptView(searchParams.get(AUTH_PROMPT_QUERY_KEY));
    const errorParam = searchParams.get('error');
    const hasError = isAuthErrorCode(errorParam);
    if (!authView && !hasError) {
      return;
    }

    const signature = `${pathname}:${searchParams.toString()}`;
    if (handledRef.current === signature) {
      return;
    }
    handledRef.current = signature;

    openAuth({
      view: authView ?? 'signin',
      error: hasError ? AUTH_ERROR_MESSAGES[errorParam] : null,
      returnTo: searchParams.get(AUTH_RETURN_QUERY_KEY),
    });

    const cleaned = buildReturnPathFromLocation(pathname, searchParams);
    router.replace(cleaned ?? pathname, { scroll: false });
  }, [loading, openAuth, pathname, router, searchParams, session]);

  return null;
}
