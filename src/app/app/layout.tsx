import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';

import { AppNavigation } from '@/components/app/AppNavigation';
import { AppProviders } from '@/components/app/AppProviders';
import { PlainFooter } from '@/components/site/PlainFooter';
import { PlainHeader } from '@/components/site/PlainHeader';
import { UserBadge } from '@/features/account/UserBadge';
import { AppGate } from '@/features/auth/AppGate';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { NotificationBell } from '@/features/notifications/NotificationBell';

// Signed-in pages: rendered in the browser, never indexed, no third-party script (design §2, C4, C8, C9).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  // The bell and the menu read the address (?org=), which a pre-built page knows only in the browser.
  return (
    <AppProviders>
      <PlainHeader homeHref="/app" isWide>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Suspense>
            <NotificationBell />
          </Suspense>
          <UserBadge />
          <SignOutButton />
        </div>
      </PlainHeader>
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense>
          <AppNavigation />
        </Suspense>
        <main id="main" className="min-w-0 flex-1">
          <AppGate>{children}</AppGate>
        </main>
      </div>
      <PlainFooter isWide />
    </AppProviders>
  );
}
