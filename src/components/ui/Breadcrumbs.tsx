import Link from 'next/link';

import { config } from '@/config';
import { breadcrumbJsonLd, type Crumb } from '@/lib/seo/json-ld';

import { JsonLd } from './JsonLd';

/**
 * Visible breadcrumb plus its BreadcrumbList structured data (design §4.2). The last crumb is the current page.
 */
export function Breadcrumbs({ trail }: { trail: readonly Crumb[] }) {
  const crumbs: Crumb[] = [{ name: 'Home', path: '/' }, ...trail];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="font-medium text-ink">
                    {crumb.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={crumb.path}
                      className="inline-flex min-h-6 items-center underline-offset-4 hover:text-primary hover:underline"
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
