'use client';

import type { ReactNode } from 'react';

import { buttonClass } from '@/components/ui/Button';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Step } from '@/components/ui/Step';
import { useSession } from '@/lib/session/useSession';
import type { User } from '@/lib/session/session';

import { SessionProblem } from './SessionProblem';
import { TermsGate } from './TermsGate';
import { useStartSession } from './useStartSession';

/**
 * For emailed links that work only while signed in. A signed-out person signs in and opens the link again: the link is
 * a secret, so it is not carried through the sign-in or stored.
 */
export function LinkGate({
  title,
  signedOut,
  mayRegister = false,
  children,
}: {
  title: string;
  signedOut: string;
  mayRegister?: boolean;
  children: (user: User) => ReactNode;
}) {
  useStartSession();
  const session = useSession();

  if (session.status === 'unavailable') return <SessionProblem />;
  if (session.status === 'signedOut') {
    return (
      <Step key="signedOut" takeFocus title={title} lead={<p>{signedOut}</p>}>
        <DocumentLink href="/login" className={`${buttonClass()} mt-8 w-full`}>
          Sign in
        </DocumentLink>
        {mayRegister ? (
          <DocumentLink href="/register" className={`${buttonClass('secondary')} mt-3 w-full`}>
            Create an account
          </DocumentLink>
        ) : null}
      </Step>
    );
  }
  if (session.status === 'loading') {
    return <Step key="loading" title={title} lead={<p role="status">One moment…</p>} />;
  }
  return session.user.termsAcceptanceRequired ? <TermsGate /> : children(session.user);
}
