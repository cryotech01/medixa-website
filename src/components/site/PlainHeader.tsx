import Image from 'next/image';
import type { ReactNode } from 'react';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { site } from '@/content/site';

/** Header of the sign-in pages and the app: the logo and, at the end, whatever the page group needs. */
export function PlainHeader({ homeHref, children }: { homeHref: string; children?: ReactNode }) {
  return (
    <header className="border-b border-divider bg-surface pt-[env(safe-area-inset-top)]">
      <div className="container-page flex h-16 items-center justify-between gap-6 sm:h-20">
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
