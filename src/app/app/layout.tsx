import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PlainHeader } from '@/components/site/PlainHeader';
import { AppGate } from '@/features/auth/AppGate';
import { SignOutButton } from '@/features/auth/SignOutButton';

// Signed-in pages: rendered in the browser, never indexed, no third-party script (design §2, C4, C8, C9).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PlainHeader homeHref="/app">
        <SignOutButton />
      </PlainHeader>
      <main id="main" className="container-page flex-1 py-10 sm:py-14">
        <AppGate>{children}</AppGate>
      </main>
    </>
  );
}
