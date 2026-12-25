import type { Metadata } from 'next';

import { AccountHome } from '@/features/account/AccountHome';

export const metadata: Metadata = { title: 'Your account', description: 'Your DOTMEDIXA account.' };

export default function AppPage() {
  return <AccountHome />;
}
