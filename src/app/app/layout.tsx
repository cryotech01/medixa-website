import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AppNavigation } from '@/components/app/AppNavigation';
import { AppProviders } from '@/components/app/AppProviders';
import { PlainFooter } from '@/components/site/PlainFooter';
import { PlainHeader } from '@/components/site/PlainHeader';
import { UserBadge } from '@/features/account/UserBadge';
import { AppGate } from '@/features/auth/AppGate';
import { SignOutButton } from '@/features/auth/SignOutButton';

// Signed-in pages: rendered in the browser, never indexed, no third-party script (design §2, C4, C8, C9).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppProviders>
      <PlainHeader homeHref="/app">
        <div className="flex min-w-0 items-center gap-4">
          <UserBadge />
          <SignOutButton />
        </div>
      </PlainHeader>
      <AppNavigation />
      <main id="main" className="flex-1">
        <AppGate>{children}</AppGate>
      </main>
      <PlainFooter />
    </AppProviders>
  );
}
