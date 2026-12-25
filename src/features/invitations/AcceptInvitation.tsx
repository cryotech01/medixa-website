'use client';

import { useCallback, useEffect, useState } from 'react';

import { Button, buttonClass } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { Step } from '@/components/ui/Step';
import { LinkGate } from '@/features/auth/LinkGate';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';
import { useLinkParameter } from '@/lib/useLinkParameter';

import { declineInvitation, invitationFacts, listInvitations, type Invitation } from './invitation';

/** The emailed invitation to join an organization. It works only for the invited, confirmed email address. */
export function AcceptInvitation() {
  const id = useLinkParameter('id');
  const token = useLinkParameter('token');
  return (
    <LinkGate
      title="You are invited"
      mayRegister
      signedOut="Sign in, or create an account, with the email address that got the invitation. Then open the link in the email again."
    >
      {(user) => <Answer key={user.id} id={id} token={token} email={user.email} />}
    </LinkGate>
  );
}

type State =
  | { name: 'loading' }
  | { name: 'found'; invitation: Invitation }
  | { name: 'unknown' }
  | { name: 'unconfirmed' }
  | { name: 'failed'; message: string }
  | { name: 'joined'; organizationId: string; organization: string }
  | { name: 'declined' };

function Answer({
  id,
  token,
  email,
}: {
  id: string | null | undefined;
  token: string | null | undefined;
  email: string;
}) {
  const [state, setState] = useState<State>({ name: 'loading' });
  const [pending, setPending] = useState<'accept' | 'decline'>();
  const [problem, setProblem] = useState<string>();

  const load = useCallback(
    () =>
      listInvitations().then(
        (invitations) => {
          const invitation = invitations.find((item) => item.id === id);
          setState(invitation && token ? { name: 'found', invitation } : { name: 'unknown' });
        },
        (error: unknown) =>
          setState(
            error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED'
              ? { name: 'unconfirmed' }
              : { name: 'failed', message: errorMessage(error) },
          ),
      ),
    [id, token],
  );
  useEffect(() => void load(), [load]);

  if (state.name === 'loading') {
    return <Step key="loading" title="You are invited" lead={<p role="status">One moment…</p>} />;
  }
  if (state.name === 'failed') {
    return (
      <Step key="failed" takeFocus title="We could not open the invitation" lead={<p>{state.message}</p>}>
        <Button className="mt-8" onClick={() => void load()}>
          Try again
        </Button>
      </Step>
    );
  }
  if (state.name === 'unconfirmed') {
    return (
      <Step
        key="unconfirmed"
        takeFocus
        title="Confirm your email address first"
        lead={
          <p>
            Open the confirmation link we sent to <strong className="break-all text-ink">{email}</strong>. Then open the
            invitation again.
          </p>
        }
      >
        <DocumentLink href="/verify-email" className={`${buttonClass()} mt-8 w-full`}>
          Send the confirmation again
        </DocumentLink>
      </Step>
    );
  }
  if (state.name === 'unknown') {
    return (
      <Step
        key="unknown"
        takeFocus
        title="This invitation cannot be used"
        lead={
          <>
            <p>
              You are signed in as <strong className="break-all text-ink">{email}</strong>. An invitation works only for
              the address it was sent to.
            </p>
            <p>If this is the right address, it has expired, been used or been taken back. Ask for a new one.</p>
          </>
        }
      >
        <DocumentLink href="/app" className={`${buttonClass()} mt-8 w-full`}>
          Open your account
        </DocumentLink>
      </Step>
    );
  }
  if (state.name === 'joined') {
    return (
      <Step
        key="joined"
        success
        takeFocus
        title={`You joined ${state.organization}`}
        lead={<p>You find it on your home page from now on.</p>}
      >
        <DocumentLink href={`/app?org=${state.organizationId}`} className={`${buttonClass()} mt-8 w-full`}>
          Continue
        </DocumentLink>
      </Step>
    );
  }
  if (state.name === 'declined') {
    return (
      <Step
        key="declined"
        takeFocus
        title="Invitation declined"
        lead={<p>You have not joined. If you change your mind, ask for a new invitation.</p>}
      >
        <DocumentLink href="/app" className={`${buttonClass()} mt-8 w-full`}>
          Open your account
        </DocumentLink>
      </Step>
    );
  }

  const { invitation } = state;
  const answer = async (kind: 'accept' | 'decline', send: () => Promise<State>) => {
    setPending(kind);
    setProblem(undefined);
    try {
      setState(await send());
    } catch (error) {
      if (error instanceof ApiError && error.code === 'NOT_FOUND') setState({ name: 'unknown' });
      else setProblem(errorMessage(error));
    } finally {
      setPending(undefined);
    }
  };
  const accept = () =>
    answer('accept', async () => {
      const { data } = await call(
        api.POST('/api/v1/me/invitations/{invitationId}/accept', {
          params: { path: { invitationId: invitation.id } },
          body: { token: token ?? '' },
        }),
      );
      return { name: 'joined', organizationId: data.organizationId, organization: data.name };
    });
  const decline = () =>
    answer('decline', async () => {
      await declineInvitation(invitation.id);
      return { name: 'declined' };
    });

  return (
    <Step key="found" takeFocus title={`Join ${invitation.organization.name}`}>
      <dl className="mt-6 divide-y divide-divider rounded-lg border border-divider">
        {invitationFacts(invitation).map(([name, value]) => (
          <div key={name} className="px-5 py-3">
            <dt className="text-sm text-muted">{name}</dt>
            <dd className="break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 space-y-4">
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button onClick={() => void accept()} pending={pending === 'accept'} pendingLabel="Joining…" className="w-full">
          Accept and join
        </Button>
        <ConfirmButton
          question="Decline this invitation?"
          confirmLabel="Decline it"
          pending={pending === 'decline'}
          pendingLabel="Declining…"
          onConfirm={() => void decline()}
        >
          Decline
        </ConfirmButton>
      </div>
    </Step>
  );
}
