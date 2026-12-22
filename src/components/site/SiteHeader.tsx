import Image from 'next/image';
import Link from 'next/link';

import { site } from '@/content/site';

// The header lockup without tagline (brand package: at least 100 px wide). Navigation arrives with the public pages
// in slice W1.
export function SiteHeader() {
  return (
    <header className="border-b border-divider bg-surface pt-[env(safe-area-inset-top)]">
      <div className="container-page flex h-16 items-center sm:h-20">
        <Link href="/" aria-label={`${site.name} home`} className="inline-flex">
          <Image
            src="/brand/logo-horizontal.svg"
            alt=""
            width={182}
            height={40}
            className="h-9 w-auto sm:h-10"
            unoptimized
          />
        </Link>
      </div>
    </header>
  );
}
