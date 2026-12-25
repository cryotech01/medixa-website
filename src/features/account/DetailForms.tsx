'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from '@/lib/forms/zod';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { showApiErrors } from '@/lib/forms/api-errors';
import { email, fullName, phone, secondFactor } from '@/lib/forms/fields';
import { api, updateUser, type User } from '@/lib/session/session';

import { ReauthFields, reauthShape, showReauthErrors } from './reauth';

interface Props {
  user: User;
  close: (message?: string) => void;
}

const formClass = 'space-y-5';

export function NameForm({ user, close }: Props) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object({ fullName })),
    defaultValues: { fullName: user.fullName },
  });
  useEffect(() => setFocus('fullName'), [setFocus]);

  const submit = handleSubmit(async (body) => {
    setProblem(undefined);
    try {
      const { data } = await call(api.PATCH('/api/v1/me', { body }));
      updateUser(data);
      close('Your name is changed.');
    } catch (error) {
      setProblem(showApiErrors(error, setError, { fullName: 'fullName' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className={formClass}>
      <Field
        label="Full name"
        autoComplete="name"
        error={formState.errors.fullName?.message}
        {...register('fullName')}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
        Save
      </Button>
    </form>
  );
}

export function EmailForm({ user, close }: Props) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object({ newEmail: email, ...reauthShape(user.twoFactorEnabled) })),
  });
  useEffect(() => setFocus('newEmail'), [setFocus]);

  const submit = handleSubmit(async ({ newEmail, currentPassword, code }) => {
    setProblem(undefined);
    try {
      await call(api.POST('/api/v1/me/email-change', { body: { newEmail, currentPassword, ...secondFactor(code) } }));
      // The API answers the same way when the address belongs to someone else, so this promises nothing more.
      close(`Check ${newEmail}: open the link we sent there, in this browser. Until then, nothing changes.`);
    } catch (error) {
      setProblem(showReauthErrors(error, setError, { newEmail: 'newEmail' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className={formClass}>
      <Field
        label="New email address"
        type="email"
        autoComplete="email"
        error={formState.errors.newEmail?.message}
        {...register('newEmail')}
      />
      <ReauthFields
        twoFactor={user.twoFactorEnabled}
        password={register('currentPassword')}
        code={register('code')}
        errors={formState.errors}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Sending…">
        Send the link
      </Button>
    </form>
  );
}

export function PhoneForm({ user, close }: Props) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object({ newPhone: phone, ...reauthShape(user.twoFactorEnabled) })),
  });
  useEffect(() => setFocus('newPhone'), [setFocus]);

  const submit = handleSubmit(async ({ newPhone, currentPassword, code }) => {
    setProblem(undefined);
    try {
      const { data } = await call(
        api.POST('/api/v1/me/phone-change', { body: { newPhone, currentPassword, ...secondFactor(code) } }),
      );
      updateUser(data);
      close('Your mobile number is changed. Our team confirms it when they call you.');
    } catch (error) {
      setProblem(showReauthErrors(error, setError, { newPhone: 'newPhone' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className={formClass}>
      <Field
        label="New mobile number"
        type="tel"
        autoComplete="tel"
        error={formState.errors.newPhone?.message}
        {...register('newPhone')}
      />
      <ReauthFields
        twoFactor={user.twoFactorEnabled}
        password={register('currentPassword')}
        code={register('code')}
        errors={formState.errors}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
        Save
      </Button>
    </form>
  );
}
