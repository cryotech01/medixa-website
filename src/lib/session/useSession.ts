'use client';

import { useSyncExternalStore } from 'react';

import { getServerSession, getSession, subscribe, type SessionState } from './session';

export function useSession(): SessionState {
  return useSyncExternalStore(subscribe, getSession, getServerSession);
}
