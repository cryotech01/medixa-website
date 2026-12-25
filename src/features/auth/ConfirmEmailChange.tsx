'use client';

import { useState } from 'react';

import { Button, buttonClass } from '@/components/ui/Button';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { Step } from '@/components/ui/Step';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { api, updateUser, withNewTokens } from '@/lib/session/session';
import { useLinkParameter } from '@/lib/useLinkParameter';

import { LinkGate } from './LinkGate';

const TITLE = 'Confirm your new email address';

/** The link sent to a new address. It works once, for the account that asked for it. */
export function ConfirmEmailChange() {
  const token = useLinkParameter('token');
  return (
    <LinkGate
      title={TITLE}
      signedOut="Sign in with your old email address first. Then open the link in the email again."
    >
      {() => <Confirm token={token} />}
    </LinkGate>
  );
}

function Confirm({ token }: { token: string | null | undefined }) {
  const [result, setResult] = useState<{ email: string } | 'invalid'>();
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string>();

  if (result && result !== 'invalid') {
    return (
      <Step
        key="changed"
        success
        takeFocus
        title="Your email address is changed"
        lead={
          <p>
            Sign in with <strong className="break-all text-ink">{result.email}</strong> from now on. Your other devices
            were signed out.
          </p>
        }
      >
        <DocumentLink href="/app/account" className={`${buttonClass()} mt-8 w-full`}>
          Continue to your account
        </DocumentLink>
      </Step>
    );
  }
  if (!token || result === 'invalid') {
    return (
      <Step
        key="invalid"
        takeFocus={result === 'invalid'}
        title="This link no longer works"
        lead={
          <p>
            It may have expired, been used already, or belong to another account. You can ask for a new one in your
            account.
          </p>
        }
      >
        <DocumentLink href="/app/account" className={`${buttonClass()} mt-8 w-full`}>
          Open your account
        </DocumentLink>
      </Step>
    );
  }

  const confirm = async () => {
    setPending(true);
    setProblem(undefined);
    try {
      const { user } = await withNewTokens(() =>
        call(api.POST('/api/v1/auth/email-change/confirm', { body: { token } })),
      );
      updateUser(user);
      setResult({ email: user.email });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') setResult('invalid');
      else if (error instanceof ApiError && error.code === 'CONFLICT') {
        setProblem('This address now belongs to another account, so it cannot be used.');
      } else setProblem(errorMessage(error));
      setPending(false);
    }
  };
  return (
    <Step key="confirm" title={TITLE} lead={<p>Your other devices will be signed out, for your safety.</p>}>
      <div className="mt-8 space-y-6">
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button onClick={() => void confirm()} pending={pending} pendingLabel="Confirming…" className="w-full">
          Confirm the new address
        </Button>
      </div>
    </Step>
  );
}
