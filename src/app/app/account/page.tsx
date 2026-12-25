import type { Metadata } from 'next';

import { AccountSettings } from '@/features/account/AccountSettings';

export const metadata: Metadata = {
  title: 'Account',
  description: 'Your photo and contact details.',
};

export default function Page() {
  return <AccountSettings />;
}
