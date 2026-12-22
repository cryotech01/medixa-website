import { ArrowRight, Check } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';

import { AudienceSplit } from '@/components/marketing/AudienceSplit';
import { CallToAction } from '@/components/marketing/CallToAction';
import { CityCards } from '@/components/marketing/CityCards';
import { EquipmentList } from '@/components/marketing/EquipmentList';
import { FaqList } from '@/components/marketing/FaqList';
import { HeroJobCard } from '@/components/marketing/HeroJobCard';
import { StatusPill } from '@/components/marketing/StatusPill';
import { StepStory } from '@/components/marketing/StepStory';
import { TrustList } from '@/components/marketing/TrustList';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { JsonLd } from '@/components/ui/JsonLd';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { config } from '@/config';
import { cityList, servedCities } from '@/content/cities';
import { faqGroups } from '@/content/faq';
import { site } from '@/content/site';
import { jobSteps } from '@/content/steps';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/json-ld';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const homeQuestions = faqGroups.flatMap((group) => group.items).slice(0, 4);

const heroPoints = ['Free for hospitals and centres', 'Verified engineers only', 'No phone numbers shared'];

const arrow = (
  <ArrowRight
    aria-hidden="true"
    size={18}
    weight="bold"
    className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
  />
);

// Home page, in the order of the UI brief §3: hero, equipment, audiences, scroll story, trust, cities, questions, CTA.
export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(config.siteUrl, servedCities), websiteJsonLd(config.siteUrl)]} />

      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="blueprint absolute inset-0 -z-10" />
        <div className="container-page grid gap-14 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pb-28 lg:pt-20">
          <div>
            <StatusPill>Opening soon in {cityList()}</StatusPill>
            <h1 className="mt-6 text-[clamp(2.25rem,7vw,4rem)] font-bold leading-[1.06] tracking-[-0.02em] text-ink">
              Verified engineers for your{' '}
              <span className="animate-underline bg-[linear-gradient(var(--color-accent),var(--color-accent))] bg-[length:100%_0.12em] bg-bottom bg-no-repeat pb-1 [box-decoration-break:clone]">
                imaging machines
              </span>
              .
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
              Post a fault on a CT, MRI or X-ray machine. Verified service engineers reply with their availability and
              their charge. You choose one, and we introduce you on a call.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/for-hospitals">
                I run a hospital or centre
                {arrow}
              </ButtonLink>
              <ButtonLink href="/for-engineers" variant="secondary">
                I am a service engineer
              </ButtonLink>
            </div>
            <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 text-sm font-medium text-ink sm:flex-row sm:flex-wrap">
              {heroPoints.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Check aria-hidden="true" size={12} weight="bold" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <HeroJobCard />
        </div>
      </section>

      <section aria-labelledby="equipment-heading" className="border-y border-divider bg-surface-alt">
        <div className="container-page grid gap-6 py-10 sm:py-12 lg:grid-cols-[16rem_1fr] lg:items-center lg:gap-12">
          <h2 id="equipment-heading" className="text-lg font-semibold text-ink" data-reveal>
            Imaging equipment we cover
          </h2>
          <EquipmentList />
        </div>
      </section>

      <section aria-labelledby="audiences-heading" className="container-page py-20 sm:py-28">
        <SectionHeading
          id="audiences-heading"
          eyebrow="Two sides, one platform"
          title="For the people who run the machines, and the people who fix them."
        />
        <div className="mt-12 sm:mt-14">
          <AudienceSplit />
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="bg-primary-soft">
        <div className="container-page py-20 sm:py-28">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="steps-heading"
              eyebrow="How it works"
              title="From fault to fixed, in six steps."
              lead="Every step happens on the platform and in writing, so both sides always know where the job stands."
            />
            <Link
              href="/how-it-works"
              className="group inline-flex min-h-12 shrink-0 items-center gap-2 font-semibold text-primary hover:text-primary-hover"
            >
              The full flow, step by step
              {arrow}
            </Link>
          </div>
          <div className="mt-14">
            <StepStory steps={jobSteps} />
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-heading" className="relative isolate overflow-hidden bg-surface-dark">
        <div aria-hidden="true" className="blueprint-dark absolute inset-0 -z-10" />
        <div className="container-page py-20 sm:py-28">
          <SectionHeading
            id="trust-heading"
            eyebrow="Trust"
            title="Clear about what we do, and what we do not."
            lead={`${site.name} is the meeting place, not the service company. That keeps it fair for both sides.`}
            inverse
          />
          <div className="mt-12 sm:mt-14">
            <TrustList name={site.name} />
          </div>
          <Link
            href="/verification"
            className="group mt-10 inline-flex min-h-12 items-center gap-2 font-semibold text-white underline-offset-4 hover:underline"
          >
            How we verify both sides
            {arrow}
          </Link>
        </div>
      </section>

      <section aria-labelledby="cities-heading">
        <div className="container-page py-20 sm:py-28">
          <SectionHeading
            id="cities-heading"
            eyebrow="Where we work"
            title={`Starting in ${cityList()}. Built for all of India.`}
            lead="We open one city at a time, and grow across India from there."
          />
          <div className="mt-12 sm:mt-14">
            <CityCards />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="bg-surface-alt">
        <div className="container-page grid gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <SectionHeading id="faq-heading" eyebrow="Questions" title="Straight answers." />
            <Link
              href="/faq"
              className="group mt-8 inline-flex min-h-12 items-center gap-2 font-semibold text-primary hover:text-primary-hover"
            >
              All questions
              {arrow}
            </Link>
          </div>
          <div data-reveal>
            <FaqList items={homeQuestions} />
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
