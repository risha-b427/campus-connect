import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/AuthProvider";
import { fetchFeed, type FeedItem } from "@/features/feed/api";

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Couldn't load the feed.";
}

// Loads recent check-ins from the user's connections (GET /api/feed).
// Used by the Feed tab and the "Friends studying now" part of Home.
export function useFeed() {
  const { session } = useAuth();
  const accessToken = session?.access_token;

  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load once when the screen opens (and again if the login changes).
  useEffect(() => {
    if (!accessToken) return;
    // Ignore the response if the screen closed before it arrived.
    let cancelled = false;

    fetchFeed(accessToken)
      .then(
        (feed) => {
          if (cancelled) return;
          setItems(feed);
          setError(null);
        },
        (err) => {
          if (!cancelled) setError(errorMessage(err));
        },
      )
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // Fetch again and replace the list (pull-to-refresh or a Refresh button).
  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setRefreshing(true);
    try {
      setItems(await fetchFeed(accessToken));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }, [accessToken]);

  return { items, loading, refreshing, error, refresh };
}
