import clsx from 'clsx';
import Link from 'next/link';

import { config } from '@/config';
import { breadcrumbJsonLd, type Crumb } from '@/lib/seo/json-ld';

import { JsonLd } from './JsonLd';

/**
 * Visible breadcrumb plus its BreadcrumbList structured data (design §4.2). The last crumb is the current page.
 * `inverse` is for the blue page hero.
 */
export function Breadcrumbs({ trail, inverse = false }: { trail: readonly Crumb[]; inverse?: boolean }) {
  const crumbs: Crumb[] = [{ name: 'Home', path: '/' }, ...trail];
  return (
    <>
      <nav aria-label="Breadcrumb" className={clsx('text-sm', inverse ? 'text-white/80' : 'text-muted')}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className={clsx('font-medium', inverse ? 'text-white' : 'text-ink')}>
                    {crumb.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={crumb.path}
                      className={clsx(
                        'inline-flex min-h-6 items-center underline-offset-4 hover:underline',
                        inverse ? 'hover:text-white' : 'hover:text-primary',
                      )}
                    >
                      {crumb.name}
                    </Link>
                    <span aria-hidden="true">/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(config.siteUrl, crumbs)} />
    </>
  );
}
