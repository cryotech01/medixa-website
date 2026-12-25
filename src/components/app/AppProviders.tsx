'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';

import { ApiError } from '@/lib/api/errors';
import { useSession } from '@/lib/session/useSession';

/** Only a missing connection or a failing server is worth a second try; the API's other answers would not change. */
function shouldRetry(failures: number, error: Error): boolean {
  return failures < 1 && error instanceof ApiError && (error.code === 'NETWORK' || error.status >= 500);
}

/** Lists and counts from the API, kept in memory only (design D8), and forgotten when the session starts or ends. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: shouldRetry, staleTime: 30_000 } } }),
  );
  const { status } = useSession();
  useEffect(() => {
    if (status !== 'signedIn') client.clear();
  }, [client, status]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
