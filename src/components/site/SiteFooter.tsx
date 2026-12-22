import Image from 'next/image';

import { site } from '@/content/site';

// The footer uses the lockup with tagline in white reverse on Precision Charcoal (brand package rules).
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-surface-dark pb-[env(safe-area-inset-bottom)] text-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-4">
          <Image
            src="/brand/logo-horizontal-tagline-white.svg"
            alt={`${site.name}, a ${site.legalName} venture`}
            width={219}
            height={48}
            className="h-12 w-auto"
            unoptimized
          />
          <p className="max-w-md text-sm text-white/85">Launching in {site.cities.join(' and ')}.</p>
        </div>

        <ul className="space-y-2 text-sm">
          <li>
            Support:{' '}
            <a
              className="font-medium underline underline-offset-4 hover:no-underline"
              href={`mailto:${site.supportEmail}`}
            >
              {site.supportEmail}
            </a>
          </li>
          <li>
            Report a security problem:{' '}
            <a
              className="font-medium underline underline-offset-4 hover:no-underline"
              href={`mailto:${site.securityEmail}`}
            >
              {site.securityEmail}
            </a>
          </li>
        </ul>
      </div>

      <div className="border-t border-white/15">
        <p className="container-page py-5 text-xs text-white/75">
          © {year} {site.legalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
