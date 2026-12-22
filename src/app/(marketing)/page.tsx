import type { Metadata } from 'next';

import { site } from '@/content/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// Holding page for slice W0: proves the layout, brand tokens and gates. The full home page is built in slice W1 with
// copy approved by the owner (design Q8).
export default function HomePage() {
  return (
    <>
      <section className="container-page py-16 sm:py-24 lg:py-32">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          Launching in {site.cities.join(' and ')}
        </p>
        <h1 className="mt-4 max-w-3xl text-[clamp(2rem,6vw,3.5rem)] font-bold text-ink">
          Verified engineers for your imaging machines.
        </h1>
        <span aria-hidden="true" className="mt-6 block h-1 w-16 rounded-full bg-accent" />
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Hospitals and diagnostic centres post a fault. Verified service engineers reply with their availability and
          their charge. You choose, and {site.name} introduces you on one call.
        </p>
        <p className="mt-4 max-w-2xl text-muted">
          {site.name} does not do the work and does not take payment: you pay the engineer directly.
        </p>
      </section>

      <section aria-labelledby="equipment-heading" className="bg-surface-alt">
        <div className="container-page py-12 sm:py-16">
          <h2 id="equipment-heading" className="text-xl font-semibold text-ink">
            Equipment we cover
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            {site.equipmentCategories.map((category) => (
              <li
                key={category}
                className="rounded-full border border-divider bg-surface px-4 py-2 text-sm font-medium text-ink"
              >
                {category}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-muted">
            Questions?{' '}
            <a
              className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
              href={`mailto:${site.supportEmail}`}
            >
              Write to {site.supportEmail}
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
