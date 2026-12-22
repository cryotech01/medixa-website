import type { ReactNode } from 'react';

import type { Photo } from '@/content/media';
import type { Crumb } from '@/lib/seo/json-ld';

import { Breadcrumbs } from '../ui/Breadcrumbs';
import { PhotoFrame } from '../ui/PhotoFrame';

/** Top of every inner page: breadcrumb, the page's one <h1>, a lead, optional actions and an optional photo. */
export function PageHero({
  trail,
  eyebrow,
  title,
  lead,
  actions,
  photo,
}: {
  trail: readonly Crumb[];
  eyebrow?: string;
  title: string;
  lead: ReactNode;
  actions?: ReactNode;
  photo?: Photo;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-divider bg-surface">
      <div aria-hidden="true" className="blueprint absolute inset-0 -z-10" />
      <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <Breadcrumbs trail={trail} />
          {eyebrow ? (
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
          ) : null}
          <h1 className="mt-3 text-[clamp(2rem,5.5vw,3.25rem)] font-bold text-ink">{title}</h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-16 origin-left animate-draw rounded-full bg-accent" />
          <div className="mt-6 max-w-2xl text-lg text-muted">{lead}</div>
          {actions ? <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div> : null}
        </div>
        {photo ? (
          <PhotoFrame
            photo={photo}
            sizes="(min-width: 64rem) 34rem, 100vw"
            priority
            className="border border-divider shadow-lg"
          />
        ) : null}
      </div>
    </section>
  );
}
