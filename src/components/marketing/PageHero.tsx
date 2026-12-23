import clsx from 'clsx';
import type { ReactNode } from 'react';

import type { Photo } from '@/content/media';
import type { Crumb } from '@/lib/seo/json-ld';

import { Breadcrumbs } from '../ui/Breadcrumbs';
import { PhotoFrame } from '../ui/PhotoFrame';

/**
 * Top of every inner page (UI brief §7.3): a light band, Medical Blue tint fading to white, with the same engineering
 * grid as the dark bands, under a thin Medical Blue line (owner, §7.3). The bold blue band is kept for the home page alone, so it stays the one brand moment and
 * inner pages stay calm. Breadcrumbs, a blue eyebrow, the page's one <h1>, the red rule, a lead, optional primary
 * and secondary buttons and an optional photo. The heading is never hidden or animated (LCP).
 */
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
    <section className="relative isolate overflow-hidden border-b border-divider bg-primary-soft">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,var(--color-primary-soft)_0%,var(--color-surface)_100%)]"
      />
      <div
        aria-hidden="true"
        className="blueprint absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,black,transparent_90%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <div
        className={clsx(
          'container-page grid gap-10 pb-14 pt-8 sm:pb-16 sm:pt-10 lg:gap-16 lg:pb-20 lg:pt-12',
          photo && 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center',
        )}
      >
        <div>
          <Breadcrumbs trail={trail} />
          {eyebrow ? (
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-primary sm:mt-10">{eyebrow}</p>
          ) : null}
          <h1
            className={clsx(
              'mt-3 max-w-[20ch] text-[clamp(2rem,5.2vw,3.125rem)] font-bold leading-[1.1] tracking-[-0.015em] text-ink',
              !eyebrow && 'mt-8 sm:mt-10',
            )}
          >
            {title}
          </h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-16 origin-left animate-draw rounded-full bg-accent" />
          <div className="mt-6 max-w-2xl text-lg text-muted [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-primary-hover">
            {lead}
          </div>
          {actions ? <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div> : null}
        </div>
        {photo ? (
          <div data-drift>
            <PhotoFrame
              photo={photo}
              sizes="(min-width: 64rem) 34rem, 100vw"
              priority
              className="border border-divider shadow-xl"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
