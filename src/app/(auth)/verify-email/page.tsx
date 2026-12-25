import type { Metadata } from 'next';

import { VerifyEmail } from '@/features/auth/VerifyEmail';

export const metadata: Metadata = {
  title: 'Confirm your email address',
  description: 'Confirm the email address of your DOTMEDIXA account.',
  // The address carries a token (design §2, C7); public/_headers says the same.
  referrer: 'no-referrer',
};

export default function Page() {
  return <VerifyEmail />;
}
