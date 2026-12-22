import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';

import { AudienceSplit } from '@/components/marketing/AudienceSplit';
import { CallToAction } from '@/components/marketing/CallToAction';
import { CityCards } from '@/components/marketing/CityCards';
import { Marquee } from '@/components/marketing/Marquee';
import { FaqList } from '@/components/marketing/FaqList';
import { HomeHero } from '@/components/marketing/HomeHero';
import { StepStory } from '@/components/marketing/StepStory';
import { TrustList } from '@/components/marketing/TrustList';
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

      <HomeHero />

      <section aria-labelledby="equipment-heading" className="border-b border-divider bg-surface-alt">
        <div className="container-page grid gap-5 py-8 sm:py-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-center lg:gap-10">
          <h2 id="equipment-heading" className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
            Imaging equipment we cover
          </h2>
          <Marquee items={site.equipmentCategories} label="Moving list of imaging equipment" />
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
