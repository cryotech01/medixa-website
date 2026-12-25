import type { FieldValues, Path, UseFormRegisterReturn, UseFormSetError } from 'react-hook-form';
import { z } from '@/lib/forms/zod';

import { Field } from '@/components/ui/Field';
import { ApiError } from '@/lib/api/errors';
import { showApiErrors } from '@/lib/forms/api-errors';
import { anyCode, presentedPassword } from '@/lib/forms/fields';

/** What the API asks for before a sensitive change: the password, and a code when two-factor sign-in is on. */
export const reauthShape = (twoFactor: boolean) => ({
  currentPassword: presentedPassword,
  code: twoFactor ? anyCode : z.string().optional(),
});

export function ReauthFields({
  twoFactor,
  password,
  code,
  errors,
}: {
  twoFactor: boolean;
  password: UseFormRegisterReturn;
  code: UseFormRegisterReturn;
  errors: { currentPassword?: { message?: string }; code?: { message?: string } };
}) {
  return (
    <>
      <Field
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...password}
      />
      {twoFactor ? (
        <Field
          label="Code"
          hint="From your authenticator app, or one of your recovery codes."
          autoComplete="one-time-code"
          spellCheck={false}
          error={errors.code?.message}
          {...code}
        />
      ) : null}
    </>
  );
}

/** Like `showApiErrors`, with the two refusals of this check on their own fields. */
export function showReauthErrors<T extends FieldValues & { currentPassword: string; code?: string | undefined }>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Record<string, Path<T>> = {},
): string | undefined {
  if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
    setError('currentPassword' as Path<T>, { message: 'That password is not correct.' }, { shouldFocus: true });
    return undefined;
  }
  if (error instanceof ApiError && error.code === 'MFA_INVALID_CODE') {
    setError(
      'code' as Path<T>,
      { message: 'That code is not correct, or it was already used. Enter the newest code.' },
      { shouldFocus: true },
    );
    return undefined;
  }
  return showApiErrors(error, setError, fields);
}
