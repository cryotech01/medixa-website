import Image from 'next/image';
import Link from 'next/link';

import { site } from '@/content/site';

import { DocumentLink } from '../ui/DocumentLink';
import { ButtonLink } from '../ui/ButtonLink';

import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';
import { SiteTopBar } from './SiteTopBar';

// Two-level header (UI brief §6): the slim top bar scrolls away; the main bar below it is sticky, with the lockup without tagline (brand package: at least 100 px wide). Gains a shadow once the page
// scrolls (data-scrolled, set by ScrollMotion).
export function SiteHeader() {
  return (
    <>
      <SiteTopBar />
      <header
        data-site-header
        className="sticky top-0 z-40 border-b border-divider bg-surface pt-[env(safe-area-inset-top)] transition-shadow duration-(--duration-base) data-[scrolled=true]:shadow-md"
      >
        <div className="container-page flex h-16 items-center justify-between gap-6 sm:h-20">
          <Link href="/" aria-label={`${site.name} home`} className="inline-flex shrink-0">
            <Image
              src="/brand/logo-horizontal.svg"
              alt=""
              width={182}
              height={40}
              className="h-8 w-auto sm:h-10"
              priority
              unoptimized
            />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks />
          </nav>
          <div className="flex items-center gap-3">
            {/* /app opens directly for someone already signed in, and asks everyone else to sign in. */}
            <DocumentLink
              href="/app"
              className="hidden min-h-11 items-center px-2 text-[0.9375rem] font-semibold text-primary hover:text-primary-hover hover:underline underline-offset-4 sm:inline-flex"
            >
              Sign in
            </DocumentLink>
            <span className="hidden sm:block">
              <ButtonLink href="/contact" size="sm">
                Contact us
              </ButtonLink>
            </span>
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}
