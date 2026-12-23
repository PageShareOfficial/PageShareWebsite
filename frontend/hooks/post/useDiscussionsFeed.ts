'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { usePostHandlers } from '@/hooks/post/usePostHandlers';
import { useReportModal } from '@/hooks/features/useReportModal';
import { useCurrentUser } from '@/hooks/user/useCurrentUser';
import { usePostsData } from '@/hooks/post/usePostsData';
import { useContentFilters } from '@/hooks/features/useContentFilters';
import { useReportedContent } from '@/hooks/features/useReportedContent';
import { needsOnboarding } from '@/utils/auth/postAuthRedirect';
import { getDiscussionsFeedLoadState } from '@/utils/post/discussionsFeedLoadState';
import { ROUTES } from '@/constants/routes';

/**
 * Loads the community feed and keeps hooks unconditional so the page can
 * return loading or error UI without breaking the Rules of Hooks.
 */
export function useDiscussionsFeed() {
  const router = useRouter();
  const { session, backendUser, backendUserError, loading, refreshBackendUser } = useAuth();
  const isSignedIn = Boolean(session);
  const { currentUser, isClient } = useCurrentUser();
  const postsData = usePostsData();
  const { filterPosts } = useContentFilters({
    currentUserHandle: currentUser.handle,
    isClient,
  });
  const { filterReportedPosts } = useReportedContent();
  const postHandlers = usePostHandlers({
    posts: postsData.posts,
    setPosts: postsData.setPosts,
    currentUser,
  });
  const reportModal = useReportModal();

  useEffect(() => {
    if (loading || !backendUser || !needsOnboarding(backendUser)) return;
    router.replace(ROUTES.onboarding);
  }, [loading, backendUser, router]);

  const filteredPosts = filterReportedPosts(filterPosts(postsData.posts), currentUser.handle);
  const { isPending, showAccountError } = getDiscussionsFeedLoadState({
    authLoading: loading,
    isSignedIn,
    backendUser,
    backendUserError,
  });

  return {
    refreshBackendUser,
    showAccountError,
    isPending,
    currentUser,
    posts: postsData.posts,
    filteredPosts,
    postsLoading: postsData.loading,
    postsError: postsData.error,
    refetchPosts: postsData.refetch,
    postHandlers,
    reportModal,
  };
}
