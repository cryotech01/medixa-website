'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call, publicApi } from '@/lib/api/client';

import { showApiErrors } from '@/lib/forms/api-errors';
import { PASSWORD_MIN_LENGTH } from '@/lib/forms/fields';
import { registerSchema } from './schemas';
import { Step } from '@/components/ui/Step';
import { useCaptcha } from './useCaptcha';

export function RegisterForm() {
  const [sentTo, setSentTo] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const captcha = useCaptcha();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async ({ fullName, email, phone, password }) => {
    setProblem(undefined);
    if (!captcha.token) return setProblem('Please complete the security check, then try again.');
    try {
      // Read at the moment of accepting, so the version is never hard-coded (design §2, C10).
      const { data: terms } = await call(publicApi.GET('/api/v1/terms'));
      await call(
        publicApi.POST('/api/v1/auth/register', {
          body: { fullName, email, phone, password, termsVersion: terms.version, captchaToken: captcha.token },
        }),
      );
      setSentTo(email);
    } catch (error) {
      captcha.renew();
      setProblem(
        showApiErrors(error, setError, {
          fullName: 'fullName',
          email: 'email',
          phone: 'phone',
          password: 'password',
        }),
      );
    }
  });

  if (sentTo) {
    return (
      <Step
        key="sent"
        success
        takeFocus
        title="Check your email"
        lead={
          <>
            {' '}
            <p>
              We sent a message to <strong className="break-all text-ink">{sentTo}</strong>. Open the link in it to
              confirm your address, then sign in.
            </p>
            <p>
              Nothing after a few minutes? Look in your spam folder, or{' '}
              <Link href="/verify-email" className="text-link">
                ask for a new link
              </Link>
              .
            </p>
          </>
        }
      />
    );
  }

  return (
    <Step
      key="form"
      title="Create your account"
      lead={
        <p>
          One account for everything: hospitals and centres, engineers and technicians. You choose what you do after
          signing in.
        </p>
      }
    >
      {/* method="post": if the form is sent before the page is ready, nothing typed ends up in the address. */}
      <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-6">
        <Field label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <Field
          label="Email address"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Field
          label="Mobile number"
          hint="Our team may call you on it. Other users never see it."
          type="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Field
          label="Password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters. A few unrelated words work well.`}
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div>
          <label className="flex min-h-11 items-start gap-3 py-2">
            <input
              type="checkbox"
              aria-invalid={errors.acceptTerms ? true : undefined}
              aria-describedby={errors.acceptTerms ? 'terms-error' : undefined}
              className="mt-0.5 size-6 shrink-0 accent-primary"
              {...register('acceptTerms')}
            />
            <span>
              I accept the{' '}
              <a href="/terms" target="_blank" className="text-link">
                terms of use<span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </span>
          </label>
          {errors.acceptTerms ? (
            <p id="terms-error" className="message-in mt-1 text-sm font-medium text-danger">
              {errors.acceptTerms.message}
            </p>
          ) : null}
        </div>
        {captcha.element}
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <Button type="submit" pending={isSubmitting} arrow pendingLabel="Creating your account…" className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-6 border-t border-divider pt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-link">
          Sign in
        </Link>
      </p>
    </Step>
  );
}
