import { ArrowRight, Check } from '@phosphor-icons/react/dist/ssr';

import { cityList } from '@/content/cities';

import { ButtonLink } from '../ui/ButtonLink';

import { HeroVisual } from './HeroVisual';
import { StatusPill } from './StatusPill';

const points = ['Free for hospitals and centres', 'Verified engineers only', 'No phone numbers shared'];

/**
 * The home page hero (UI brief §3): a deep Medical Blue band (one hue, lighter at the top) with the blueprint grid,
 * white text (7.15:1 on the brand blue) and the example job screen. The heading is never hidden or animated, so it
 * paints first (LCP).
 */
export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,var(--color-primary)_0%,var(--color-primary-hover)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_60%_at_78%_38%,rgb(255_255_255/0.14),transparent_70%)]"
      />
      <div aria-hidden="true" className="blueprint-dark absolute inset-0 -z-10" />

      <div className="container-page grid gap-14 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:items-center lg:gap-16 lg:pb-24 lg:pt-20">
        <div>
          <StatusPill inverse>Opening soon in {cityList()}</StatusPill>
          <h1 className="mt-6 max-w-[17ch] text-[clamp(2.125rem,5.6vw,3.375rem)] font-bold leading-[1.08] tracking-[-0.02em]">
            Verified engineers for your imaging machines.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/85 sm:text-xl">
            Post a fault on a CT, MRI or X-ray machine. Verified service engineers reply with their availability and
            their charge. You choose one, and we introduce you on a call.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/for-hospitals" variant="inverse">
              I run a hospital or centre
              <ArrowRight
                aria-hidden="true"
                size={18}
                weight="bold"
                className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
              />
            </ButtonLink>
            <ButtonLink href="/for-engineers" variant="outline-inverse">
              I am a service engineer
            </ButtonLink>
          </div>
          <ul className="mt-9 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm font-medium text-white/90 sm:flex-row sm:flex-wrap sm:gap-x-6">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Check aria-hidden="true" size={13} weight="bold" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
