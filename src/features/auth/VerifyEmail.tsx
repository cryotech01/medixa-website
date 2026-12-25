'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';

import { EmailLinkForm } from './EmailLinkForm';
import { StepHeading } from './StepHeading';
import { useLinkToken } from './useLinkToken';

/**
 * Confirms an email address. The link works once, and some mail systems open links before the person does, so the
 * address is confirmed by a button and not by opening the page.
 */
export function VerifyEmail() {
  const token = useLinkToken();
  const [result, setResult] = useState<'confirmed' | 'invalid'>();
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string>();

  if (result === 'confirmed') {
    return (
      <div className="space-y-6">
        <StepHeading takeFocus>Your email address is confirmed</StepHeading>
        {/* /app opens directly when this browser is already signed in, and asks for sign-in otherwise. */}
        <DocumentLink href="/app" className="text-link inline-flex min-h-11 items-center">
          Continue to DOTMEDIXA
        </DocumentLink>
      </div>
    );
  }

  if (token && result !== 'invalid') {
    const confirm = async () => {
      setPending(true);
      setProblem(undefined);
      try {
        await call(publicApi.POST('/api/v1/auth/email/verify', { body: { token } }));
        setResult('confirmed');
      } catch (error) {
        if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') setResult('invalid');
        else setProblem(errorMessage(error));
      } finally {
        setPending(false);
      }
    };
    return (
      <div className="space-y-6">
        <StepHeading>Confirm your email address</StepHeading>
        <p>One tap and your address is confirmed.</p>
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button onClick={() => void confirm()} pending={pending} pendingLabel="Confirming…" className="w-full">
          Confirm my email address
        </Button>
      </div>
    );
  }

  return (
    <>
      <StepHeading key={result} takeFocus={result === 'invalid'}>
        {result === 'invalid' ? 'This link no longer works' : 'Get a new confirmation link'}
      </StepHeading>
      <p className="mt-3 text-muted">
        {result === 'invalid'
          ? 'It may have expired or been used already. If you confirmed your address before, just sign in. Otherwise, ask for a new link.'
          : 'Enter the address you registered with and we will send the link again.'}
      </p>
      <EmailLinkForm purpose="verify" />
    </>
  );
}
