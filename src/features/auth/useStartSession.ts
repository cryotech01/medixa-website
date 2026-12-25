import { useEffect } from 'react';

import { followOtherTabs, startSession } from '@/lib/session/session';

/** For a page that needs the signed-in person: finds out who it is, and follows the other tabs. */
export function useStartSession(): void {
  useEffect(() => {
    void startSession();
    return followOtherTabs();
  }, []);
}
