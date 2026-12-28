'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { currentItem, useWorkspaces } from '@/features/account/workspaces';
import { WorkspaceSwitcher } from '@/features/account/WorkspaceSwitcher';
import { useSession } from '@/lib/session/useSession';

const columns: Record<number, string> = { 3: 'grid-cols-3', 4: 'grid-cols-4' };

/**
 * The menu of the current workspace: beside the page on wide screens, one row above it on phones and tablets. An
 * engineer, a hospital and a personal account each see only their own parts.
 */
export function AppNavigation() {
  const session = useSession();
  const isReady = session.status === 'signedIn' && !session.user.termsAcceptanceRequired;
  const { all, current } = useWorkspaces(isReady);
  const pathname = usePathname();
  if (!isReady) return null;
  const here = currentItem(current.navigation, pathname);
  return (
    <div className="border-b border-divider bg-surface lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="container-page pt-3 lg:sticky lg:top-0 lg:px-4 lg:py-6">
        <nav aria-label={current.name}>
          {all.length > 1 ? <WorkspaceSwitcher key={current.key} all={all} current={current} /> : null}
          <ul className={clsx('mt-1 grid lg:mt-5 lg:grid-cols-1 lg:gap-1', columns[current.navigation.length])}>
            {current.navigation.map((item) => {
              const { path, label, icon: ItemIcon, hasOwnPath } = item;
              const isHere = item === here;
              return (
                <li key={path}>
                  <Link
                    href={hasOwnPath ? path : `${path}${current.query}`}
                    aria-current={isHere ? 'page' : undefined}
                    className={clsx(
                      'flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 text-xs font-semibold sm:text-sm',
                      'transition-colors duration-(--duration-fast)',
                      'lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-r-md lg:border-b-0 lg:border-l-4 lg:px-4 lg:text-base',
                      isHere
                        ? 'border-accent text-ink lg:bg-primary-soft lg:text-primary'
                        : 'border-transparent text-muted hover:text-primary lg:hover:bg-surface-alt',
                    )}
                  >
                    <ItemIcon aria-hidden="true" size={22} weight={isHere ? 'fill' : 'regular'} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
