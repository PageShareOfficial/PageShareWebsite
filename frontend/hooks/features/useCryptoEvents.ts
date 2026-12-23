'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchCryptoEvents } from '@/lib/api/cryptoEventsApi';
import type { CryptoEventsFeed } from '@/types/cryptoEvents';
import {
  canUseCachedCryptoEvents,
  hasCryptoEvents,
  readCachedCryptoEvents,
  writeCachedCryptoEvents,
} from '@/utils/events/cryptoEventsCache';
import { getErrorMessage } from '@/utils/error/getErrorMessage';

interface UseCryptoEventsResult {
  feed: CryptoEventsFeed | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

function seedFromInitialFeed(
  initialFeed: CryptoEventsFeed | null,
): CryptoEventsFeed | null {
  return hasCryptoEvents(initialFeed) ? initialFeed : null;
}

/**
 * Crypto events feed. A server-rendered `initialFeed` seeds the UI when it has events; empty SSR
 * responses still trigger a client fetch so `/api/v1/events` runs in the browser.
 */
export function useCryptoEvents(
  initialFeed: CryptoEventsFeed | null = null,
): UseCryptoEventsResult {
  const [feed, setFeed] = useState<CryptoEventsFeed | null>(() =>
    seedFromInitialFeed(initialFeed),
  );
  const [isLoading, setIsLoading] = useState(() => !hasCryptoEvents(initialFeed));
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (hasCryptoEvents(initialFeed) && reloadToken === 0) {
      writeCachedCryptoEvents(initialFeed);
      return;
    }

    let cancelled = false;
    const cached = readCachedCryptoEvents();
    if (cached && hasCryptoEvents(cached.feed)) {
      setFeed(cached.feed);
    }
    if (canUseCachedCryptoEvents(cached, reloadToken)) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    fetchCryptoEvents()
      .then((freshFeed) => {
        if (cancelled) return;
        setFeed(freshFeed);
        if (hasCryptoEvents(freshFeed)) {
          writeCachedCryptoEvents(freshFeed);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(getErrorMessage(err, 'Could not load crypto events'));
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialFeed, reloadToken]);

  const retry = useCallback(() => setReloadToken((token) => token + 1), []);

  return { feed, isLoading, error, retry };
}
