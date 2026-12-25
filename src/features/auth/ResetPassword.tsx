'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button, buttonClass } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';

import { showApiErrors } from '@/lib/forms/api-errors';
import { PASSWORD_MIN_LENGTH } from '@/lib/forms/fields';
import { resetPasswordSchema } from './schemas';
import { Step } from '@/components/ui/Step';
import { useLinkParameter } from '@/lib/useLinkParameter';

/** Chooses a new password with the emailed link. */
export function ResetPassword() {
  const token = useLinkParameter('token');
  const [result, setResult] = useState<'changed' | 'invalid'>();
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  });

  if (result === 'changed') {
    return (
      <Step
        key="changed"
        success
        takeFocus
        title="Your password is changed"
        lead={<p>For your safety, every device was signed out. Sign in with your new password.</p>}
      >
        <Link href="/login" className={`${buttonClass()} mt-8 w-full`}>
          Sign in
        </Link>
      </Step>
    );
  }

  if (token === null || result === 'invalid') {
    return (
      <Step
        key="invalid"
        takeFocus={result === 'invalid'}
        title="This link no longer works"
        lead={<p>It may have expired, been used already, or been cut off by your email app.</p>}
      >
        <Link href="/forgot-password" className={`${buttonClass()} mt-8 w-full`}>
          Ask for a new link
        </Link>
      </Step>
    );
  }

  const submit = handleSubmit(async ({ newPassword }) => {
    if (!token) return;
    setProblem(undefined);
    try {
      await call(publicApi.POST('/api/v1/auth/password/reset', { body: { token, newPassword } }));
      setResult('changed');
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 'VALIDATION_ERROR') return setProblem(errorMessage(error));
      if (error.details.some(({ path }) => path === 'token')) return setResult('invalid');
      // `newPassword`: too short or too long. `password`: too common, or it contains the name or email address.
      setProblem(showApiErrors(error, setError, { password: 'newPassword', newPassword: 'newPassword' }));
    }
  });

  return (
    <Step key="form" title="Choose a new password">
      <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-6">
        <Field
          label="New password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters. A few unrelated words work well.`}
          type="password"
          autoComplete="new-password"
          error={formState.errors.newPassword?.message}
          {...register('newPassword')}
        />
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…" className="w-full">
          Save the new password
        </Button>
      </form>
    </Step>
  );
}
