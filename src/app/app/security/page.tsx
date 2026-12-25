import type { Metadata } from 'next';

import { SecuritySettings } from '@/features/account/SecuritySettings';

export const metadata: Metadata = {
  title: 'Security',
  description: 'Password, two-factor sign-in and devices.',
};

export default function Page() {
  return <SecuritySettings />;
}
