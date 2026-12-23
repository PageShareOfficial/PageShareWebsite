'use client';

import { useSearchParams } from 'next/navigation';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { AUTH_RETURN_QUERY_KEY, safeReturnPath } from '@/utils/auth/authGate';

export function usePostAuthReturnPath(): string | null {
  const searchParams = useSearchParams();
  const { returnTo } = useAuthOverlay();
  return (
    safeReturnPath(searchParams.get(AUTH_RETURN_QUERY_KEY)) ?? returnTo
  );
}
