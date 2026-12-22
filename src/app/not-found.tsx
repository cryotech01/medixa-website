import type { Metadata } from 'next';
import Link from 'next/link';

import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { mainNavigation } from '@/content/site';

// Next.js adds `<meta name="robots" content="noindex">` to this page itself.
export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="container-page flex-1 py-16 sm:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">Error 404</p>
        <h1 className="mt-4 text-[clamp(1.75rem,5vw,2.75rem)] font-bold">This page does not exist.</h1>
        <p className="mt-4 max-w-xl text-muted">The address may be mistyped, or the page may have moved.</p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center rounded-md bg-primary px-6 font-semibold text-white transition-colors duration-(--duration-fast) hover:bg-primary-hover"
        >
          Go to the home page
        </Link>
        <h2 className="mt-12 text-lg font-semibold">Or try one of these</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {mainNavigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
