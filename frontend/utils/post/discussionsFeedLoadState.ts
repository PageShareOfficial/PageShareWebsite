import type { BackendUser } from '@/contexts/AuthContext';
import { needsOnboarding } from '@/utils/auth/postAuthRedirect';

export interface DiscussionsFeedLoadInput {
  authLoading: boolean;
  isSignedIn: boolean;
  backendUser: BackendUser | null;
  backendUserError: string | null;
}

export function getDiscussionsFeedLoadState({
  authLoading,
  isSignedIn,
  backendUser,
  backendUserError,
}: DiscussionsFeedLoadInput): { isPending: boolean; showAccountError: boolean } {
  const showAccountError = isSignedIn && !authLoading && Boolean(backendUserError);
  const isPending =
    authLoading || (isSignedIn && (!backendUser || needsOnboarding(backendUser)));
  return { isPending, showAccountError };
}
