import { ROUTES } from '@/constants/routes';
import { AUTH_PROTECTED_ROUTES, RESERVED_ROUTES } from '@/utils/core/routeConstants';
import { resolvePostAuthPath } from '@/utils/auth/postAuthRedirect';

export const AUTH_PROMPT_QUERY_KEY = 'auth';
export const AUTH_RETURN_QUERY_KEY = 'next';

const AUTH_RETURN_STORAGE_KEY = 'pageshare:auth-return-to';
const AUTH_PROMO_QUERY_KEYS = [
  AUTH_PROMPT_QUERY_KEY,
  AUTH_RETURN_QUERY_KEY,
  'error',
] as const;

export type AuthPromptView = 'signin' | 'signup';

/** Rejects open redirects and auth-only paths. */
export function safeReturnPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith('/') || path.startsWith('//')) {
    return null;
  }
  if (path.startsWith('/auth/')) {
    return null;
  }
  return path;
}

export function parseAuthPromptView(
  value: string | null | undefined,
): AuthPromptView | null {
  if (value === 'signin' || value === 'signup') {
    return value;
  }
  return null;
}

/** Pathname only (no query or hash). */
export function pathnameFromHref(pathnameOrHref: string): string {
  return pathnameOrHref.split('?')[0]?.split('#')[0] ?? '';
}

/** Path + query with hash removed (safe for returnTo). */
export function hrefWithoutHash(href: string): string {
  return href.split('#')[0] ?? href;
}

function isProtectedUsernamePath(segments: string[]): boolean {
  const firstSegment = segments[0]?.toLowerCase() ?? '';
  if (segments.length < 1 || RESERVED_ROUTES.has(firstSegment)) {
    return false;
  }
  const isPostDetailRoute =
    segments.length === 3 && segments[1]?.toLowerCase() === 'posts';
  return !isPostDetailRoute;
}

/** Path guests must sign in to use; client opens the auth overlay on these URLs. */
export function isAuthRequiredPath(pathnameOrHref: string): boolean {
  const pathname = pathnameFromHref(pathnameOrHref);
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase() ?? '';

  if (AUTH_PROTECTED_ROUTES.has(firstSegment)) {
    return true;
  }
  return isProtectedUsernamePath(segments);
}

function stripAuthPromoParams(searchParams: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(searchParams.toString());
  for (const key of AUTH_PROMO_QUERY_KEYS) {
    params.delete(key);
  }
  return params;
}

/** Current location without auth-promo query keys (post–sign-in / URL cleanup target). */
export function buildReturnPathFromLocation(
  pathname: string,
  searchParams: URLSearchParams,
): string | null {
  const params = stripAuthPromoParams(searchParams);
  const query = params.toString();
  return safeReturnPath(`${pathname}${query ? `?${query}` : ''}`);
}

/**
 * Where to send a guest after closing the auth overlay without signing in.
 * Only redirects when the address bar is still on a protected path.
 */
export function dismissPathAfterAuthClose(options: {
  hasSession: boolean;
  currentPathname: string;
  dismissTarget: string | null;
}): string | null {
  if (options.hasSession || !options.dismissTarget) {
    return null;
  }
  if (!isAuthRequiredPath(options.currentPathname)) {
    return null;
  }
  return options.dismissTarget;
}

export function stashAuthReturnTo(path: string | null): void {
  const safe = safeReturnPath(path);
  if (!safe || typeof sessionStorage === 'undefined') {
    return;
  }
  sessionStorage.setItem(AUTH_RETURN_STORAGE_KEY, safe);
}

export function peekAuthReturnTo(): string | null {
  if (typeof sessionStorage === 'undefined') {
    return null;
  }
  return safeReturnPath(sessionStorage.getItem(AUTH_RETURN_STORAGE_KEY));
}

export function clearAuthReturnTo(): void {
  if (typeof sessionStorage === 'undefined') {
    return;
  }
  sessionStorage.removeItem(AUTH_RETURN_STORAGE_KEY);
}

/** Read and remove in one step. Prefer peek + clear on success when async work may retry. */
export function consumeAuthReturnTo(): string | null {
  const path = peekAuthReturnTo();
  clearAuthReturnTo();
  return path;
}

export async function resolveDestinationAfterSignIn(
  accessToken: string,
  returnTo: string | null | undefined,
  options?: { recordSessionStart?: boolean },
): Promise<string> {
  if (!accessToken) {
    throw new Error('Access token is required after sign-in');
  }
  const destination = await resolvePostAuthPath(accessToken, options);
  if (destination === ROUTES.onboarding) {
    return destination;
  }
  return safeReturnPath(returnTo) ?? destination;
}
