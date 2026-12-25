'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/**
 * The `token` of an emailed link. `undefined` while the pre-built page is starting, `null` when the address has no
 * usable token.
 */
export function useLinkToken(): string | null | undefined {
  return useSyncExternalStore(
    never,
    () => {
      const token = new URLSearchParams(window.location.search).get('token');
      return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
    },
    () => undefined,
  );
}
