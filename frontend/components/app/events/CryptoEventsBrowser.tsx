'use client';

import { useMemo, useState } from 'react';
import ErrorState from '@/components/app/common/ErrorState';
import Loading from '@/components/app/common/Loading';
import CryptoEventFilterTabs from '@/components/app/events/CryptoEventFilterTabs';
import CryptoEventsList from '@/components/app/events/CryptoEventsList';
import { useCryptoEvents } from '@/hooks/features/useCryptoEvents';
import type { CryptoEventsFeed, CryptoEventsSource } from '@/types/cryptoEvents';
import { filterCryptoEvents, type CryptoEventFilter } from '@/utils/events/cryptoEventFilters';
import { hasCryptoEvents } from '@/utils/events/cryptoEventsCache';

function SourceAttribution({ source }: { source: CryptoEventsSource }) {
  return (
    <p className="mt-8 text-center text-xs text-gray-500">
      Events listed by{' '}
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-gray-300"
      >
        {source.name}
      </a>
    </p>
  );
}

function CryptoEventsBody({
  feed,
  isLoading,
  activeFilter,
  onRetry,
}: Readonly<{
  feed: CryptoEventsFeed | null;
  isLoading: boolean;
  activeFilter: CryptoEventFilter;
  onRetry: () => void;
}>) {
  const visibleEvents = useMemo(
    () => (feed ? filterCryptoEvents(feed.events, activeFilter) : []),
    [feed, activeFilter],
  );

  if (hasCryptoEvents(feed)) {
    return (
      <>
        <CryptoEventsList events={visibleEvents} />
        <SourceAttribution source={feed.source} />
      </>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <ErrorState
      title="Crypto events are temporarily unavailable."
      message=""
      onRetry={onRetry}
      actionLabel="Try again"
      className="min-h-[40vh]"
    />
  );
}

/** Interactive part of /events: filters and the event grid, seeded with the server-rendered feed. */
export default function CryptoEventsBrowser({
  initialFeed,
}: Readonly<{ initialFeed: CryptoEventsFeed | null }>) {
  const { feed, isLoading, retry } = useCryptoEvents(initialFeed);
  const [activeFilter, setActiveFilter] = useState<CryptoEventFilter>('all');

  return (
    <div className="space-y-5">
      <CryptoEventFilterTabs activeFilter={activeFilter} onChange={setActiveFilter} />
      <CryptoEventsBody
        feed={feed}
        isLoading={isLoading}
        activeFilter={activeFilter}
        onRetry={retry}
      />
    </div>
  );
}
