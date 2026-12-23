import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/constants/routes';
import {
  buildReturnPathFromLocation,
  clearAuthReturnTo,
  consumeAuthReturnTo,
  dismissPathAfterAuthClose,
  hrefWithoutHash,
  isAuthRequiredPath,
  parseAuthPromptView,
  pathnameFromHref,
  peekAuthReturnTo,
  safeReturnPath,
  stashAuthReturnTo,
} from '@/utils/auth/authGate';

describe('auth return storage', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
    });
  });

  it('peek leaves the path until clear', () => {
    stashAuthReturnTo('/bookmarks');
    expect(peekAuthReturnTo()).toBe('/bookmarks');
    expect(peekAuthReturnTo()).toBe('/bookmarks');
    clearAuthReturnTo();
    expect(peekAuthReturnTo()).toBeNull();
  });

  it('consume removes immediately', () => {
    stashAuthReturnTo('/watchlist');
    expect(consumeAuthReturnTo()).toBe('/watchlist');
    expect(peekAuthReturnTo()).toBeNull();
  });
});

describe('safeReturnPath', () => {
  it('allows in-app relative paths', () => {
    expect(safeReturnPath('/bookmarks')).toBe('/bookmarks');
    expect(safeReturnPath('/submit-prediction?tab=draft')).toBe(
      '/submit-prediction?tab=draft',
    );
  });

  it('rejects open redirects and auth routes', () => {
    expect(safeReturnPath('https://evil.test')).toBeNull();
    expect(safeReturnPath('//evil.test')).toBeNull();
    expect(safeReturnPath('/auth/callback')).toBeNull();
  });
});

describe('parseAuthPromptView', () => {
  it('parses sign-in and sign-up', () => {
    expect(parseAuthPromptView('signin')).toBe('signin');
    expect(parseAuthPromptView('signup')).toBe('signup');
    expect(parseAuthPromptView('other')).toBeNull();
  });
});

describe('pathnameFromHref / hrefWithoutHash', () => {
  it('strips query and hash from pathname', () => {
    expect(pathnameFromHref('/bookmarks?x=1#top')).toBe('/bookmarks');
  });

  it('keeps query when removing hash', () => {
    expect(hrefWithoutHash('/settings?tab=billing#x')).toBe('/settings?tab=billing');
  });
});

describe('buildReturnPathFromLocation', () => {
  it('strips auth promo query keys', () => {
    const params = new URLSearchParams('auth=signin&next=%2Fbookmarks&foo=1');
    expect(buildReturnPathFromLocation('/bookmarks', params)).toBe('/bookmarks?foo=1');
  });
});

describe('dismissPathAfterAuthClose', () => {
  it('redirects only when still on a protected path without a session', () => {
    expect(
      dismissPathAfterAuthClose({
        hasSession: false,
        currentPathname: '/bookmarks',
        dismissTarget: '/predictions',
      }),
    ).toBe('/predictions');
    expect(
      dismissPathAfterAuthClose({
        hasSession: false,
        currentPathname: '/predictions',
        dismissTarget: '/predictions',
      }),
    ).toBeNull();
    expect(
      dismissPathAfterAuthClose({
        hasSession: true,
        currentPathname: '/bookmarks',
        dismissTarget: '/predictions',
      }),
    ).toBeNull();
  });
});

describe('isAuthRequiredPath', () => {
  it('matches auth-protected sections', () => {
    expect(isAuthRequiredPath(ROUTES.bookmarks)).toBe(true);
    expect(isAuthRequiredPath(ROUTES.submitPrediction)).toBe(true);
    expect(isAuthRequiredPath(ROUTES.predictions)).toBe(false);
    expect(isAuthRequiredPath(ROUTES.discussions)).toBe(false);
    expect(isAuthRequiredPath(ROUTES.plans)).toBe(false);
  });

  it('treats profiles as protected but public post links as open', () => {
    expect(isAuthRequiredPath('/analyst_h')).toBe(true);
    expect(isAuthRequiredPath('/analyst_h/posts/abc-123')).toBe(false);
  });
});