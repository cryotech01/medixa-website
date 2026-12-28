import clsx from 'clsx';
import Image from 'next/image';
import type { ReactNode } from 'react';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { site } from '@/content/site';

/**
 * Header of the sign-in pages (phones and tablets) and the app: the logo and, at the end, whatever the page group needs.
 * The thin Medical Blue line below it is the one of the public inner pages (UI brief §7.3).
 */
export function PlainHeader({
  homeHref,
  className,
  isWide = false,
  children,
}: {
  homeHref: string;
  className?: string;
  /** Reaches the edges on wide screens, in line with the menu of the app. */
  isWide?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className={clsx('border-b-4 border-primary bg-surface pt-[env(safe-area-inset-top)]', className)}>
      <div
        className={clsx(
          'container-page flex h-16 items-center justify-between gap-4 sm:h-20',
          isWide && 'lg:max-w-none lg:px-6',
        )}
      >
        <DocumentLink href={homeHref} aria-label={`${site.name} home`} className="inline-flex shrink-0">
          <Image
            src="/brand/logo-horizontal.svg"
            alt=""
            width={182}
            height={40}
            className="h-8 w-auto sm:h-10"
            priority
            unoptimized
          />
        </DocumentLink>
        {children}
      </div>
    </header>
  );
}
