/**
 * Rules for quick feedback while typing (design D9), shared by the forms. The API checks everything again and has the
 * last word.
 *
 * The forms on pre-built pages set no `defaultValues`: they would erase what someone typed before the page was ready.
 */
import { z } from 'zod';

// Without this, Zod tries `eval` to run faster, which our Content-Security-Policy blocks and reports.
z.config({ jitless: true });

export const PASSWORD_MIN_LENGTH = 10;

export const fullName = z.string().trim().min(2, 'Enter your full name').max(100, 'Use at most 100 characters');

export const email = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .pipe(z.email('Enter an email address like name@example.com'));

export const phone = z
  .string()
  .trim()
  .refine((value) => /^(\+91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, '')), {
    error: 'Enter an Indian mobile number, like 98765 43210',
  });

export const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(128, 'Use at most 128 characters');

export const presentedPassword = z.string().min(1, 'Enter your password');

const TOTP = /^\d{6}$/;
const RECOVERY = /^[0-9A-Za-z][0-9A-Za-z -]{10,18}[0-9A-Za-z]$/;

export const totpCode = z
  .string()
  .transform((value) => value.replace(/\s/g, ''))
  .pipe(z.string().regex(TOTP, 'Enter the 6-digit code from your app'));

export const recoveryCode = z.string().trim().regex(RECOVERY, 'Enter a recovery code, like AB12-CD34-EF56');

/** One field that takes either kind of code. */
export const anyCode = z
  .string()
  .trim()
  .refine((value) => TOTP.test(value.replace(/\s/g, '')) || RECOVERY.test(value), {
    error: 'Enter the 6-digit code from your app, or a recovery code',
  });

/** Sends a code under the name the API expects for its kind. Without two-factor sign-in there is none. */
export function secondFactor(code: string | undefined): { code?: string; recoveryCode?: string } {
  if (!code) return {};
  const digits = code.replace(/\s/g, '');
  return TOTP.test(digits) ? { code: digits } : { recoveryCode: code };
}
