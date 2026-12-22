import type { Icon } from '@phosphor-icons/react';
import {
  ArrowRight,
  EnvelopeSimple,
  Hospital,
  Info,
  ListNumbers,
  LockKey,
  MapPin,
  Question,
  ShieldCheck,
  Wrench,
} from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { pageSummaries, type PagePath } from '@/content/pages';

import { SectionHeading } from '../ui/SectionHeading';

const icons: Record<PagePath, Icon> = {
  '/for-hospitals': Hospital,
  '/for-engineers': Wrench,
  '/how-it-works': ListNumbers,
  '/verification': ShieldCheck,
  '/faq': Question,
  '/cities': MapPin,
  '/about': Info,
  '/contact': EnvelopeSimple,
  '/security': LockKey,
};

/**
 * "Where to go next" (UI brief §7): three cards at the end of an inner page, to the pages its reader most likely
 * needs next. Each card is one link; its name is the page title and summary.
 */
export function RelatedPages({ paths }: { paths: readonly [PagePath, PagePath, PagePath] }) {
  return (
    <section aria-labelledby="related-heading" className="border-t border-divider bg-surface">
      <div className="container-page py-16 sm:py-20">
        <SectionHeading id="related-heading" eyebrow="Keep exploring" title="Where to go next." />
        <ul className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5" data-reveal-stagger>
          {paths.map((path) => {
            const { title, text } = pageSummaries[path];
            const PageIcon = icons[path];
            return (
              <li key={path}>
                <Link
                  href={path}
                  className="group lift flex h-full flex-col rounded-xl border border-divider bg-surface p-6 hover:border-primary"
                >
                  <span className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <PageIcon aria-hidden="true" size={24} />
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      size={20}
                      weight="bold"
                      className="text-primary transition-transform duration-(--duration-fast) group-hover:translate-x-1"
                    />
                  </span>
                  <span className="mt-5 text-xl font-semibold text-ink group-hover:text-primary">{title}</span>
                  <span className="mt-2 text-muted">{text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
