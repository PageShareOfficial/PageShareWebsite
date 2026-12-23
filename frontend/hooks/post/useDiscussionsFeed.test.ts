import { describe, expect, it } from 'vitest';
import { getDiscussionsFeedLoadState } from '@/utils/post/discussionsFeedLoadState';

describe('getDiscussionsFeedLoadState', () => {
  it('does not block guests after auth finishes loading', () => {
    expect(
      getDiscussionsFeedLoadState({
        authLoading: false,
        isSignedIn: false,
        backendUser: null,
        backendUserError: null,
      }),
    ).toEqual({ isPending: false, showAccountError: false });
  });

  it('waits for backend user when signed in', () => {
    expect(
      getDiscussionsFeedLoadState({
        authLoading: false,
        isSignedIn: true,
        backendUser: null,
        backendUserError: null,
      }),
    ).toEqual({ isPending: true, showAccountError: false });
  });

  it('shows account error only for signed-in users', () => {
    expect(
      getDiscussionsFeedLoadState({
        authLoading: false,
        isSignedIn: true,
        backendUser: null,
        backendUserError: 'Failed',
      }),
    ).toEqual({ isPending: true, showAccountError: true });
  });
});
