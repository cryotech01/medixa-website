'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';

import { showApiErrors } from '@/lib/forms/api-errors';
import { emailOnlySchema } from './schemas';
import { useCaptcha } from './useCaptcha';

const purposes = {
  verify: {
    path: '/api/v1/auth/email/resend',
    sent: 'If this address has an account that still needs confirming, a new link is on its way.',
  },
  reset: {
    path: '/api/v1/auth/password/forgot',
    sent: 'If this address has an account, a link to choose a new password is on its way.',
  },
} as const;

/**
 * Asks for an emailed link. The answer never says whether the address has an account, because the API does not tell us
 * (auth doc §8).
 */
export function EmailLinkForm({ purpose }: { purpose: keyof typeof purposes }) {
  const { path, sent } = purposes[purpose];
  const [problem, setProblem] = useState<string>();
  const [done, setDone] = useState(false);
  const captcha = useCaptcha();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(emailOnlySchema),
  });

  const submit = handleSubmit(async ({ email }) => {
    setProblem(undefined);
    setDone(false);
    if (!captcha.token) return setProblem('Please complete the security check, then try again.');
    try {
      await call(publicApi.POST(path, { body: { email, captchaToken: captcha.token } }));
      setDone(true);
    } catch (error) {
      setProblem(showApiErrors(error, setError, { email: 'email' }));
    } finally {
      captcha.renew();
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-6">
      <Field
        label="Email address"
        type="email"
        autoComplete="email"
        error={formState.errors.email?.message}
        {...register('email')}
      />
      {captcha.element}
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      {done ? <Notice kind="success">{sent} Look in your spam folder too.</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Sending…" className="w-full">
        Send the link
      </Button>
    </form>
  );
}
