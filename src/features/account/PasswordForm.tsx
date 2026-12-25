'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from '@/lib/forms/zod';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { newPassword, PASSWORD_MIN_LENGTH, secondFactor } from '@/lib/forms/fields';
import { api, withNewTokens } from '@/lib/session/session';

import { ReauthFields, reauthShape, showReauthErrors } from './reauth';

export function PasswordForm({ twoFactor, close }: { twoFactor: boolean; close: (message: string) => void }) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object({ ...reauthShape(twoFactor), newPassword })),
  });
  useEffect(() => setFocus('currentPassword'), [setFocus]);

  const submit = handleSubmit(async ({ currentPassword, code, newPassword: next }) => {
    setProblem(undefined);
    try {
      await withNewTokens(() =>
        call(
          api.POST('/api/v1/auth/password/change', {
            body: { currentPassword, newPassword: next, ...secondFactor(code) },
          }),
        ),
      );
      close('Your password is changed. Your other devices were signed out.');
    } catch (error) {
      setProblem(showReauthErrors(error, setError, { newPassword: 'newPassword', password: 'newPassword' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="space-y-5">
      <ReauthFields
        twoFactor={twoFactor}
        password={register('currentPassword')}
        code={register('code')}
        errors={formState.errors}
      />
      <Field
        label="New password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters. A few unrelated words work well.`}
        type="password"
        autoComplete="new-password"
        error={formState.errors.newPassword?.message}
        {...register('newPassword')}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
        Change the password
      </Button>
    </form>
  );
}
