'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';

import { showApiErrors } from '@/lib/forms/api-errors';
import { recoverySchema, totpSchema } from './schemas';
import { Step } from '@/components/ui/Step';

interface Props {
  challengeToken: string;
  /** `remaining` is the number of recovery codes left, given only after one was used. */
  onSignedIn: (remaining: number | undefined) => void;
  onStartAgain: (notice?: string) => void;
}

/** The second step of signing in: a code from the authenticator app, or one of the recovery codes. */
export function TwoFactorStep(props: Props) {
  const [method, setMethod] = useState<'app' | 'recovery'>('app');
  const useApp = method === 'app';
  return (
    <Step
      key={method}
      takeFocus
      title={useApp ? 'Enter your code' : 'Use a recovery code'}
      lead={
        <p>
          {useApp
            ? 'Open your authenticator app and type the 6-digit code for DOTMEDIXA.'
            : 'Type one of the codes you saved when you set up two-factor sign-in. Each code works once.'}
        </p>
      }
    >
      <CodeForm method={method} {...props} />
      <div className="mt-6 flex flex-col items-start gap-1 border-t border-divider pt-4">
        <button type="button" onClick={() => setMethod(useApp ? 'recovery' : 'app')} className="text-link min-h-11">
          {useApp ? 'Use a recovery code instead' : 'Use the authenticator app instead'}
        </button>
        <button type="button" onClick={() => props.onStartAgain()} className="text-link min-h-11">
          Back to sign in
        </button>
      </div>
    </Step>
  );
}

function CodeForm({ method, challengeToken, onSignedIn, onStartAgain }: Props & { method: 'app' | 'recovery' }) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(method === 'app' ? totpSchema : recoverySchema),
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async ({ code }) => {
    setProblem(undefined);
    try {
      const { data } = await call(
        publicApi.POST('/api/v1/auth/mfa/verify', {
          body: { challengeToken, ...(method === 'app' ? { code } : { recoveryCode: code }) },
        }),
      );
      onSignedIn(data.recoveryCodesRemaining);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'MFA_CHALLENGE_EXPIRED') {
        onStartAgain(errorMessage(error));
        return;
      }
      setProblem(showApiErrors(error, setError, { code: 'code', recoveryCode: 'code' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-6">
      {method === 'app' ? (
        <Field
          label="6-digit code"
          code
          inputMode="numeric"
          autoComplete="one-time-code"
          error={errors.code?.message}
          {...register('code')}
        />
      ) : (
        <Field
          label="Recovery code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          error={errors.code?.message}
          {...register('code')}
        />
      )}
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={isSubmitting} arrow pendingLabel="Checking…" className="w-full">
        Continue
      </Button>
    </form>
  );
}
