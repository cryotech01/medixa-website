import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PlainHeader } from '@/components/site/PlainHeader';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { legalNavigation, site } from '@/content/site';

// Sign-in pages: one form in the middle and nothing else to distract. Never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PlainHeader homeHref="/" />
      <main id="main" className="flex-1 sm:bg-surface-alt sm:py-14">
        <div className="mx-auto w-full max-w-lg bg-surface px-4 py-10 sm:rounded-lg sm:border sm:border-divider sm:px-10">
          {children}
        </div>
      </main>
      <footer className="border-t border-divider pb-[env(safe-area-inset-bottom)]">
        <ul className="container-page flex flex-wrap gap-x-6 py-3 text-sm">
          {legalNavigation.map((link) => (
            <li key={link.href}>
              <DocumentLink href={link.href} className="inline-flex min-h-11 items-center hover:underline">
                {link.label}
              </DocumentLink>
            </li>
          ))}
          <li>
            <a href={`mailto:${site.supportEmail}`} className="inline-flex min-h-11 items-center hover:underline">
              {site.supportEmail}
            </a>
          </li>
        </ul>
      </footer>
    </>
  );
}
