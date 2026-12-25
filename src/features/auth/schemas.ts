import { z } from '@/lib/forms/zod';

import { email, fullName, newPassword, phone, presentedPassword, recoveryCode, totpCode } from '@/lib/forms/fields';

export const registerSchema = z.object({
  fullName,
  email,
  phone,
  password: newPassword,
  acceptTerms: z.literal(true, 'Accept the terms of use to create an account'),
});

export const loginSchema = z.object({ email, password: presentedPassword });

export const emailOnlySchema = z.object({ email });

export const resetPasswordSchema = z.object({ newPassword });

export const totpSchema = z.object({ code: totpCode });

export const recoverySchema = z.object({ code: recoveryCode });
