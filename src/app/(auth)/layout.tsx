import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PlainFooter } from '@/components/site/PlainFooter';
import { PlainHeader } from '@/components/site/PlainHeader';
import { BrandPanel } from '@/features/auth/BrandPanel';

// Sign-in pages (UI brief §9): the brand on one side, one form on the other. Never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <BrandPanel />
      <div className="flex flex-col">
        <PlainHeader homeHref="/" className="lg:hidden" />
        <main id="main" className="flex flex-1 flex-col px-4 py-10 sm:px-8 sm:py-14 lg:justify-center lg:py-16">
          <div className="mx-auto w-full max-w-[27rem]">{children}</div>
        </main>
        <PlainFooter />
      </div>
    </div>
  );
}
