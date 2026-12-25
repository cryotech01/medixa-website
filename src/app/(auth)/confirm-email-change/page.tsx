import type { Metadata } from 'next';

import { ConfirmEmailChange } from '@/features/auth/ConfirmEmailChange';

export const metadata: Metadata = {
  title: 'Confirm your new email address',
  description: 'Confirm the new email address of your DOTMEDIXA account.',
  // The address carries a token (design §2, C7); public/_headers says the same.
  referrer: 'no-referrer',
};

export default function Page() {
  return <ConfirmEmailChange />;
}
