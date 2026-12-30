'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The parts of one area of the app, each a page of its own. `query` is kept while moving between them. */
export function Tabs({
  label,
  tabs,
  query = '',
}: {
  label: string;
  tabs: readonly { href: string; label: string }[];
  query?: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-wrap gap-x-4 border-b sm:gap-x-6 border-divider">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={`${tab.href}${query}`}
          aria-current={pathname === tab.href ? 'page' : undefined}
          className={clsx(
            '-mb-px inline-flex min-h-11 items-center border-b-2 font-semibold',
            pathname === tab.href ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-primary',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
