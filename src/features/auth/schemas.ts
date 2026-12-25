/**
 * Rules for quick feedback while typing (design D9). The API checks everything again and has the last word.
 *
 * The forms set no `defaultValues`: they would erase what someone typed before the page was ready (slow phones).
 */
import { z } from 'zod';

// Without this, Zod tries `eval` to run faster, which our Content-Security-Policy blocks and reports.
z.config({ jitless: true });

export const PASSWORD_MIN_LENGTH = 10;

export const email = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .pipe(z.email('Enter an email address like name@example.com'));

export const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(128, 'Use at most 128 characters');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100, 'Use at most 100 characters'),
  email,
  phone: z
    .string()
    .trim()
    .refine((value) => /^(\+91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, '')), {
      error: 'Enter an Indian mobile number, like 98765 43210',
    }),
  password: newPassword,
  acceptTerms: z.literal(true, 'Accept the terms of use to create an account'),
});

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });

export const emailOnlySchema = z.object({ email });

export const resetPasswordSchema = z.object({ newPassword });

export const totpSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'Enter the 6-digit code from your app')),
});

export const recoverySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z][0-9A-Za-z -]{10,18}[0-9A-Za-z]$/, 'Enter a recovery code, like AB12-CD34-EF56'),
});
