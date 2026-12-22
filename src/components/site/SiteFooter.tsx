import Image from 'next/image';
import Link from 'next/link';

import { servedCities } from '@/content/cities';
import { companyNavigation, legalNavigation, mainNavigation, site } from '@/content/site';

const linkClass = 'inline-flex min-h-11 items-center text-white/85 hover:text-white hover:underline underline-offset-4';

function FooterColumn({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">{title}</h2>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The footer uses the lockup with tagline in white reverse on Precision Charcoal (brand package rules). Text on the
// dark band is white only: blue and red fail contrast there (design §7.1).
export function SiteFooter() {
  const year = new Date().getFullYear();
  const cityLinks = servedCities.map((city) => ({ href: `/cities/${city.slug}`, label: city.name }));

  return (
    <footer className="mt-auto bg-surface-dark pb-[env(safe-area-inset-bottom)] text-white">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-5">
          <Image
            src="/brand/logo-horizontal-tagline-white.svg"
            alt={`${site.name}, a ${site.legalName} venture`}
            width={219}
            height={48}
            className="h-12 w-auto"
            unoptimized
          />
          <p className="max-w-sm text-sm text-white/85">
            Verified engineers for imaging equipment. Starting in Pune and Mumbai, growing across India.
          </p>
          <ul className="space-y-1 text-sm">
            <li>
              <a className={linkClass} href={`mailto:${site.supportEmail}`}>
                {site.supportEmail}
              </a>
            </li>
            <li>
              <a className={linkClass} href={`mailto:${site.securityEmail}`}>
                {site.securityEmail}
              </a>
            </li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-3">
          <FooterColumn title="Platform" links={mainNavigation} />
          <FooterColumn title="Company" links={companyNavigation} />
          <FooterColumn title="Cities" links={[...cityLinks, { href: '/cities', label: 'All cities' }]} />
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. All rights reserved.
          </p>
          <ul className="flex gap-5">
            {legalNavigation.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
