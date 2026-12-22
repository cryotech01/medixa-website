import { ArrowRight, EnvelopeSimple } from '@phosphor-icons/react/dist/ssr';

import { cityList } from '@/content/cities';
import { site } from '@/content/site';

import { ButtonLink } from '../ui/ButtonLink';

/**
 * Closing band on every public page. Sign-up opens with the app (slice W2); until then the honest next step is an
 * email to support.
 */
export function CallToAction() {
  return (
    <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden bg-surface-dark text-white">
      <div aria-hidden="true" className="blueprint-dark absolute inset-0 -z-10" />
      <div className="container-page grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl" data-reveal>
          <h2 id="cta-heading" className="text-[clamp(1.875rem,5vw,3rem)] font-bold leading-[1.1]">
            {site.name} opens soon in {cityList()}.
          </h2>
          <span aria-hidden="true" className="mt-5 block h-1 w-12 rounded-full bg-accent" />
          <p className="mt-5 text-lg text-white/85">
            Run a hospital or diagnostic centre, or service imaging equipment? Write to us and we will tell you as soon
            as you can join.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row" data-reveal>
          <ButtonLink href={`mailto:${site.supportEmail}`} variant="inverse">
            <EnvelopeSimple aria-hidden="true" size={20} weight="bold" />
            {site.supportEmail}
          </ButtonLink>
          <ButtonLink href="/how-it-works" variant="outline-inverse">
            How it works
            <ArrowRight
              aria-hidden="true"
              size={18}
              weight="bold"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
