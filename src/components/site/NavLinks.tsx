'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { mainNavigation } from '@/content/site';

/** Desktop navigation. The current section is marked for screen readers and shown with the red underline. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {mainNavigation.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? 'page' : undefined}
              className={clsx(
                'relative inline-flex min-h-11 items-center px-3 text-[0.9375rem] font-medium transition-colors duration-(--duration-fast)',
                'after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-(--duration-base)',
                current
                  ? 'text-ink after:scale-x-100'
                  : 'text-muted after:scale-x-0 hover:text-ink hover:after:scale-x-100',
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
