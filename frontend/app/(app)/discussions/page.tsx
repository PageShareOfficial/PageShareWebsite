'use client';

import dynamic from 'next/dynamic';
import Topbar from '@/components/app/layout/Topbar';
import Feed from '@/components/app/feed/Feed';
import Loading from '@/components/app/common/Loading';
import AccountLoadErrorView from '@/components/auth/AccountLoadErrorView';
import { useDiscussionsFeed } from '@/hooks/post/useDiscussionsFeed';

const PostComposer = dynamic(() => import('@/components/app/composer/PostComposer'), {
  ssr: false,
});
const ReportModal = dynamic(() => import('@/components/app/modals/ReportModal'), {
  ssr: false,
});

function DiscussionsPending() {
  return (
    <div className="flex flex-1 items-center justify-center min-h-[50vh]">
      <Loading />
    </div>
  );
}

function DiscussionsFeedView({
  feed,
}: {
  feed: ReturnType<typeof useDiscussionsFeed>;
}) {
  const { postHandlers, reportModal } = feed;

  return (
    <>
      <Topbar />
      <div className="flex-1 flex pb-16 md:pb-0">
        <div className="w-full border-l border-r border-white/10 px-2 py-6 lg:px-4">
          <Feed
            posts={feed.filteredPosts}
            onNewIdeaClick={() => {}}
            onLike={postHandlers.handleLike}
            onRepost={postHandlers.handleRepost}
            onComment={postHandlers.handleComment}
            onVote={postHandlers.handleVote}
            onDelete={postHandlers.handleDelete}
            hasUserReposted={postHandlers.hasUserReposted}
            currentUserHandle={feed.currentUser.handle}
            onNewPost={postHandlers.handleNewPost}
            onReportClick={reportModal.handleReportClick}
            postsLoading={feed.postsLoading}
            postsError={feed.postsError}
            onRefresh={feed.refetchPosts}
            isPosting={postHandlers.isPosting}
            postError={postHandlers.postError}
            onClearPostError={postHandlers.clearPostError}
          />
        </div>
      </div>
      {postHandlers.isQuoteRepostOpen && postHandlers.quoteRepostPostId && (
        <PostComposer
          currentUser={feed.currentUser}
          onSubmit={(text) => postHandlers.handleQuoteRepostSubmit(text)}
          onClose={() => {
            postHandlers.setIsQuoteRepostOpen(false);
            postHandlers.setQuoteRepostPostId(null);
          }}
          isModal={true}
          originalPostId={postHandlers.quoteRepostPostId}
          allPosts={feed.posts}
        />
      )}
      <ReportModal
        isOpen={reportModal.reportModalOpen}
        onClose={reportModal.handleReportSubmitted}
        contentType={reportModal.reportContentType}
        contentId={reportModal.reportContentId}
        postId={reportModal.reportPostId}
        reportedUserHandle={reportModal.reportUserHandle}
        reportedUserDisplayName={reportModal.reportUserDisplayName}
        reportedUserId={undefined}
        currentUserHandle={feed.currentUser.handle}
        onReport={reportModal.handleReportSubmitted}
      />
    </>
  );
}

export default function DiscussionsPage() {
  const feed = useDiscussionsFeed();

  if (feed.showAccountError) {
    return (
      <AccountLoadErrorView
        onRetry={feed.refreshBackendUser}
        className="flex-1 min-h-[50vh]"
      />
    );
  }

  if (feed.isPending) return <DiscussionsPending />;
  return <DiscussionsFeedView feed={feed} />;
}
