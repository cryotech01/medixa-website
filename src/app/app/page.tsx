import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AccountHome } from '@/features/account/AccountHome';

export const metadata: Metadata = { title: 'Your account', description: 'Your DOTMEDIXA account.' };

export default function AppPage() {
  // Reads the address (?org=), which a pre-built page knows only in the browser.
  return (
    <Suspense>
      <AccountHome />
    </Suspense>
  );
}
