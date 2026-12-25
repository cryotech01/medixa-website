'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { announceSessionChange } from '@/lib/session/session';

import { showApiErrors } from '@/lib/forms/api-errors';
import { loginSchema } from './schemas';
import { Step } from '@/components/ui/Step';
import { TwoFactorStep } from './TwoFactorStep';
import { useCaptcha } from './useCaptcha';

type LoginStep =
  | { name: 'password'; notice?: string }
  | { name: 'code'; challengeToken: string }
  | { name: 'recoveryCodeUsed'; remaining: number }
  | { name: 'staff' };

/**
 * The cookie is set: open the app as a new document. The access token of the login answer is not kept here; /app gets
 * its own from the cookie, on a page without the Turnstile script (design §2, C1 and C8).
 */
function openApp() {
  window.location.replace('/app');
}

/** Sign-in: password, then a two-factor code when the account uses one. */
export function LoginFlow() {
  const [step, setStep] = useState<LoginStep>({ name: 'password' });

  if (step.name === 'code') {
    return (
      <TwoFactorStep
        challengeToken={step.challengeToken}
        onSignedIn={(remaining) => {
          announceSessionChange();
          if (remaining === undefined) openApp();
          else setStep({ name: 'recoveryCodeUsed', remaining });
        }}
        onStartAgain={(notice) => setStep({ name: 'password', ...(notice ? { notice } : {}) })}
      />
    );
  }
  if (step.name === 'recoveryCodeUsed') {
    return (
      <Step
        key="recovery"
        success
        takeFocus
        title="You are signed in"
        lead={
          <p>
            That recovery code is now used up.{' '}
            <strong>
              {step.remaining === 0
                ? 'You have none left.'
                : `You have ${step.remaining} ${step.remaining === 1 ? 'code' : 'codes'} left.`}
            </strong>{' '}
            Without your authenticator app or a recovery code, you cannot sign in.
          </p>
        }
      >
        <Button onClick={openApp} arrow className="mt-8 w-full">
          Continue
        </Button>
      </Step>
    );
  }
  if (step.name === 'staff') {
    return (
      <Step
        key="staff"
        takeFocus
        title="Set up two-factor sign-in first"
        lead={
          <p>
            This is a DOTMEDIXA team account. Sign in to the admin app and set up two-factor sign-in there. After that
            you can sign in here too.
          </p>
        }
      />
    );
  }
  return (
    <PasswordStep
      notice={step.notice}
      onSignedIn={() => {
        announceSessionChange();
        openApp();
      }}
      onNext={setStep}
    />
  );
}

function PasswordStep({
  notice,
  onSignedIn,
  onNext,
}: {
  notice: string | undefined;
  onSignedIn: () => void;
  onNext: (step: LoginStep) => void;
}) {
  const [problem, setProblem] = useState(notice);
  // The API asks for the check only after several failed attempts.
  const [captchaNeeded, setCaptchaNeeded] = useState(false);
  const captcha = useCaptcha({ hidden: !captchaNeeded });
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(loginSchema),
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const submit = handleSubmit(async (credentials) => {
    setProblem(undefined);
    try {
      const { data } = await call(
        publicApi.POST('/api/v1/auth/login', {
          body: { ...credentials, ...(captcha.token ? { captchaToken: captcha.token } : {}) },
        }),
      );
      if ('mfaRequired' in data) onNext({ name: 'code', challengeToken: data.challengeToken });
      else if ('mfaEnrollmentRequired' in data) onNext({ name: 'staff' });
      else onSignedIn();
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CAPTCHA_REQUIRED') setCaptchaNeeded(true);
      captcha.renew();
      setProblem(showApiErrors(error, setError, { email: 'email', password: 'password' }));
      // Keeps the form from counting as sent, which shows "Signing in…".
      setError('root', {});
    }
  });

  return (
    <Step title="Sign in" takeFocus={notice !== undefined} lead={<p>Use the email address you registered with.</p>}>
      <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-6">
        <Field
          label="Email address"
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...register('email')}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        {captcha.element}
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button
          type="submit"
          pending={isSubmitting || isSubmitSuccessful}
          arrow
          pendingLabel="Signing in…"
          className="w-full"
        >
          Sign in
        </Button>
      </form>
      <ul className="mt-6 space-y-1 border-t border-divider pt-4">
        <li>
          <Link href="/forgot-password" className="text-link inline-flex min-h-11 items-center">
            Forgot your password?
          </Link>
        </li>
        <li>
          New here?{' '}
          <Link href="/register" className="text-link inline-flex min-h-11 items-center">
            Create an account
          </Link>
        </li>
      </ul>
    </Step>
  );
}
