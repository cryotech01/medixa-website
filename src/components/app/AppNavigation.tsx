'use client';

import { Bell, House, ShieldCheck, UserCircle } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useUnreadCount } from '@/features/notifications/useUnreadCount';
import { useSession } from '@/lib/session/useSession';

const items = [
  { href: '/app', label: 'Home', icon: House },
  { href: '/app/notifications', label: 'Notifications', icon: Bell },
  { href: '/app/account', label: 'Account', icon: UserCircle },
  { href: '/app/security', label: 'Security', icon: ShieldCheck },
];

/** The four parts of the app, in one row that fits a 360 px screen. */
export function AppNavigation() {
  const session = useSession();
  const ready = session.status === 'signedIn' && !session.user.termsAcceptanceRequired;
  const pathname = usePathname();
  const unread = useUnreadCount(ready);
  if (!ready) return null;
  return (
    <nav aria-label="App" className="border-b border-divider bg-surface">
      <ul className="container-page grid grid-cols-4 sm:flex sm:gap-8">
        {items.map(({ href, label, icon: ItemIcon }) => {
          const current = pathname === href;
          const count = href === '/app/notifications' ? unread : 0;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={clsx(
                  'flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 text-xs font-semibold sm:flex-row sm:gap-2 sm:text-base',
                  'transition-colors duration-(--duration-fast)',
                  current ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-primary',
                )}
              >
                <span className="relative">
                  <ItemIcon aria-hidden="true" size={22} weight={current ? 'fill' : 'regular'} />
                  {count > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -right-3 -top-2 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold leading-5 text-white"
                    >
                      {count > 99 ? '99+' : count}
                    </span>
                  ) : null}
                </span>
                <span className={clsx(count > 0 && 'sm:ml-1.5')}>
                  {label}
                  {count > 0 ? <span className="sr-only"> ({count} unread)</span> : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
