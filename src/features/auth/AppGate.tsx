'use client';

import { useEffect, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { followOtherTabs, startSession } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

import { Step } from './Step';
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
      <Standalone>
        <Step
          takeFocus
          title="We could not reach DOTMEDIXA"
          lead={
            <p>
              Check your internet connection. If it works, the problem is on our side: please try again in a few
              minutes.
            </p>
          }
        >
          <Button className="mt-8" onClick={() => void startSession()}>
            Try again
          </Button>
        </Step>
      </Standalone>
    );
  }
  if (session.status !== 'signedIn') {
    return (
      <div role="status">
        <span className="sr-only">Opening your account…</span>
        {/* The shape of the coming page, so nothing jumps when it arrives. */}
        <div aria-hidden="true" className="bg-primary-soft">
          <div className="container-page space-y-4 py-10 motion-safe:animate-pulse sm:py-14">
            <div className="h-4 w-28 rounded-sm bg-divider" />
            <div className="h-10 w-72 max-w-full rounded-md bg-divider" />
          </div>
        </div>
        <div aria-hidden="true" className="container-page grid gap-6 py-10 motion-safe:animate-pulse lg:grid-cols-2">
          <div className="h-64 rounded-lg bg-surface-alt" />
          <div className="h-64 rounded-lg bg-surface-alt" />
        </div>
      </div>
    );
  }
  return session.user.termsAcceptanceRequired ? (
    <Standalone>
      <TermsGate />
    </Standalone>
  ) : (
    children
  );
}

function Standalone({ children }: { children: ReactNode }) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="max-w-xl">{children}</div>
    </div>
  );
}
