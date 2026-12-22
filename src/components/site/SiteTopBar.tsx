import { EnvelopeSimple, MapPin } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { servedCities } from '@/content/cities';
import { site } from '@/content/site';

const topLinks = [
  { href: '/about', label: 'About' },
  { href: '/verification', label: 'Verification' },
  { href: '/security', label: 'Security' },
] as const;

const linkClass =
  'inline-flex min-h-11 md:min-h-9 items-center text-white/85 transition-colors hover:text-white hover:underline underline-offset-4';

/**
 * The slim upper level of the two-level header (UI brief §6): where we work on the left, company links and the
 * support email on the right, all in one "Company" navigation landmark. Not sticky: it scrolls away and the main bar stays. Phones show the cities line only;
 * the menu holds the rest.
 */
export function SiteTopBar() {
  return (
    <nav aria-label="Company" className="bg-surface-dark text-[0.8125rem] text-white">
      <div className="container-page flex min-h-9 items-center justify-between gap-6">
        <Link href="/cities" className={`${linkClass} gap-1.5`}>
          <MapPin aria-hidden="true" size={15} weight="bold" />
          {servedCities.map((city) => city.name).join(' · ')} · more cities soon
        </Link>
        <ul className="hidden items-center gap-5 md:flex">
          {topLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass}>
                {link.label}
              </Link>
            </li>
          ))}
          <li aria-hidden="true" className="h-4 w-px bg-white/25" />
          <li>
            <a href={`mailto:${site.supportEmail}`} className={`${linkClass} gap-1.5`}>
              <EnvelopeSimple aria-hidden="true" size={15} weight="bold" />
              {site.supportEmail}
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
}
