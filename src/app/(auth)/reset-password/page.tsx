import type { Metadata } from 'next';

import { ResetPassword } from '@/features/auth/ResetPassword';

export const metadata: Metadata = {
  title: 'Choose a new password',
  description: 'Choose a new password for your DOTMEDIXA account.',
  // The address carries a token (design §2, C7); public/_headers says the same.
  referrer: 'no-referrer',
};

export default function Page() {
  return <ResetPassword />;
}
