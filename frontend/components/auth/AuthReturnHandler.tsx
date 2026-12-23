'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { publicEntryPath } from '@/constants/routes';
import { useAuth } from '@/contexts/AuthContext';
import {
  clearAuthReturnTo,
  peekAuthReturnTo,
  resolveDestinationAfterSignIn,
} from '@/utils/auth/authGate';

/**
 * After Google OAuth, the callback cannot read overlay state. The return path is
 * stashed in sessionStorage before leaving for Google.
 */
export default function AuthReturnHandler() {
  const { session, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const handledRef = useRef(false);

  useEffect(() => {
    if (loading || !session?.access_token || handledRef.current) {
      return;
    }
    if (pathname !== publicEntryPath()) {
      return;
    }

    const returnTo = peekAuthReturnTo();
    if (!returnTo) {
      return;
    }

    handledRef.current = true;
    void resolveDestinationAfterSignIn(session.access_token, returnTo, {
      recordSessionStart: false,
    })
      .then((destination) => {
        clearAuthReturnTo();
        router.replace(destination);
      })
      .catch((error: unknown) => {
        console.error('[auth] failed to resolve OAuth return path', error);
        handledRef.current = false;
      });
  }, [loading, pathname, router, session?.access_token]);

  return null;
}
