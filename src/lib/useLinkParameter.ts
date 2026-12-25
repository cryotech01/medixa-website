'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

const patterns = { token: /^[A-Za-z0-9_-]{43}$/, id: /^[a-f0-9]{24}$/ };

/**
 * A part of an emailed link. `undefined` while the pre-built page is starting, `null` when the address has no usable
 * value.
 */
export function useLinkParameter(name: keyof typeof patterns): string | null | undefined {
  return useSyncExternalStore(
    never,
    () => {
      const value = new URLSearchParams(window.location.search).get(name);
      return value && patterns[name].test(value) ? value : null;
    },
    () => undefined,
  );
}
