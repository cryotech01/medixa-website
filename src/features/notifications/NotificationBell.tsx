'use client';

import { Bell } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useWorkspaces } from '@/features/account/workspaces';
import { useSession } from '@/lib/session/useSession';

import { useUnread } from './useUnread';

/** In the header of every workspace. Opening it does not leave the workspace. */
export function NotificationBell() {
  const session = useSession();
  const isReady = session.status === 'signedIn' && !session.user.termsAcceptanceRequired;
  const { current } = useWorkspaces(isReady);
  const { total } = useUnread(isReady);
  const isHere = usePathname() === '/app/notifications';
  if (!isReady) return null;
  return (
    <Link
      href={`/app/notifications${current.query}`}
      aria-current={isHere ? 'page' : undefined}
      className={clsx(
        'relative grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-(--duration-fast)',
        isHere ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-surface-alt hover:text-primary',
      )}
    >
      <Bell aria-hidden="true" size={26} weight={isHere ? 'fill' : 'regular'} />
      <span className="sr-only">Notifications{total > 0 ? ` (${total} unread)` : null}</span>
      {total > 0 ? (
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold leading-5 text-white"
        >
          {total > 99 ? '99+' : total}
        </span>
      ) : null}
    </Link>
  );
}
