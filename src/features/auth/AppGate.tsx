'use client';

import { useEffect, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { followOtherTabs, startSession } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

import { StepHeading } from './StepHeading';
import { TermsGate } from './TermsGate';

/** Shows the pages under /app only to a signed-in person who has accepted the current terms (design §2, C2 and C10). */
export function AppGate({ children }: { children: ReactNode }) {
  const session = useSession();

  useEffect(() => {
    void startSession();
    return followOtherTabs();
  }, []);

  useEffect(() => {
    if (session.status === 'signedOut') window.location.replace('/login');
  }, [session.status]);

  if (session.status === 'unavailable') {
    return (
      <div className="max-w-xl space-y-5">
        <StepHeading takeFocus>We could not reach DOTMEDIXA</StepHeading>
        <p>
          Check your internet connection. If it works, the problem is on our side: please try again in a few minutes.
        </p>
        <Button onClick={() => void startSession()}>Try again</Button>
      </div>
    );
  }
  if (session.status !== 'signedIn') {
    return (
      <div role="status" className="space-y-4">
        <span className="sr-only">Opening your account…</span>
        <div aria-hidden="true" className="h-9 w-56 rounded-md bg-surface-alt" />
        <div aria-hidden="true" className="h-40 max-w-xl rounded-lg bg-surface-alt" />
      </div>
    );
  }
  return session.user.termsAcceptanceRequired ? <TermsGate /> : children;
}
