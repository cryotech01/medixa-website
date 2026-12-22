import clsx from 'clsx';
import type { ReactNode } from 'react';

import type { Photo } from '@/content/media';
import type { Crumb } from '@/lib/seo/json-ld';

import { Breadcrumbs } from '../ui/Breadcrumbs';
import { PhotoFrame } from '../ui/PhotoFrame';

import { BlueBand } from './BlueBand';

/**
 * Top of every inner page (UI brief §7): the home page's Medical Blue band, white breadcrumbs, an eyebrow, the page's
 * one <h1>, the red rule, a lead and optional white buttons (`inverse`, `outline-inverse`) and photo. Links in the
 * lead are white and underlined. The heading is never hidden or animated (LCP).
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
    <section className="relative isolate overflow-hidden bg-primary text-white">
      <BlueBand glow={photo ? '80% 45%' : '85% 20%'} />
      <div
        className={clsx(
          'container-page grid gap-10 pb-14 pt-8 sm:pb-16 sm:pt-10 lg:gap-16 lg:pb-20 lg:pt-12',
          photo && 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center',
        )}
      >
        <div>
          <Breadcrumbs trail={trail} inverse />
          {eyebrow ? (
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-white/80 sm:mt-10">{eyebrow}</p>
          ) : null}
          <h1
            className={clsx(
              'mt-3 max-w-[20ch] text-[clamp(2rem,5.2vw,3.125rem)] font-bold leading-[1.1] tracking-[-0.015em]',
              !eyebrow && 'mt-8 sm:mt-10',
            )}
          >
            {title}
          </h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-16 origin-left animate-draw rounded-full bg-accent" />
          <div className="mt-6 max-w-2xl text-lg text-white/85 [&_a]:font-semibold [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:decoration-2">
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
              className="shadow-2xl ring-1 ring-white/25"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
