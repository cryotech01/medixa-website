import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';

import { AudienceSplit } from '@/components/marketing/AudienceSplit';
import { CallToAction } from '@/components/marketing/CallToAction';
import { CityCards } from '@/components/marketing/CityCards';
import { EquipmentList } from '@/components/marketing/EquipmentList';
import { FaqList } from '@/components/marketing/FaqList';
import { HeroJobCard } from '@/components/marketing/HeroJobCard';
import { StepFlow } from '@/components/marketing/StepFlow';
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

export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(config.siteUrl, servedCities), websiteJsonLd(config.siteUrl)]} />

      <section className="overflow-hidden">
        <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">Starting in {cityList()}</p>
            <h1 className="mt-4 text-[clamp(2.125rem,6.5vw,3.75rem)] font-bold leading-[1.1] text-ink">
              Verified engineers for your imaging machines.
            </h1>
            <span aria-hidden="true" className="mt-6 block h-1 w-16 rounded-full bg-accent" />
            <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
              Post a fault on a CT, MRI or X-ray machine. Verified service engineers reply with their availability and
              their charge. You choose one, and we introduce you on a call.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/for-hospitals">I run a hospital or centre</ButtonLink>
              <ButtonLink href="/for-engineers" variant="secondary">
                I am a service engineer
              </ButtonLink>
            </div>
            <p className="mt-6 text-sm text-muted">
              Free for hospitals and diagnostic centres. You pay the engineer directly.
            </p>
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

      <section aria-labelledby="audiences-heading" className="container-page py-16 sm:py-24">
        <SectionHeading
          id="audiences-heading"
          eyebrow="Two sides, one platform"
          title="For the people who run the machines, and the people who fix them."
        />
        <div className="mt-10 sm:mt-12">
          <AudienceSplit />
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="bg-surface-alt">
        <div className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              id="steps-heading"
              eyebrow="How it works"
              title="From fault to fixed, in six steps."
              lead="Every step happens on the platform, in writing, so both sides know where the job stands."
            />
            <Link
              href="/how-it-works"
              className="group mt-8 inline-flex min-h-12 items-center gap-2 font-semibold text-primary hover:text-primary-hover"
            >
              The full flow, step by step
              <ArrowRight
                aria-hidden="true"
                size={18}
                weight="bold"
                className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
              />
            </Link>
          </div>
          <StepFlow steps={jobSteps} />
        </div>
      </section>

      <section aria-labelledby="trust-heading" className="container-page py-16 sm:py-24">
        <SectionHeading
          id="trust-heading"
          eyebrow="Trust"
          title="Clear about what we do, and what we do not."
          lead={`${site.name} is the meeting place, not the service company. That keeps it fair for both sides.`}
        />
        <div className="mt-10 rounded-xl bg-surface-alt p-3 sm:mt-12 sm:p-4">
          <TrustList name={site.name} />
        </div>
      </section>

      <section aria-labelledby="cities-heading" className="border-t border-divider">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading
            id="cities-heading"
            eyebrow="Where we work"
            title={`Starting in ${cityList()}. Built for all of India.`}
            lead="We open one city at a time, and grow across India from there."
          />
          <div className="mt-10 sm:mt-12">
            <CityCards />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="bg-surface-alt">
        <div className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <SectionHeading id="faq-heading" eyebrow="Questions" title="Straight answers." />
            <Link
              href="/faq"
              className="group mt-8 inline-flex min-h-12 items-center gap-2 font-semibold text-primary hover:text-primary-hover"
            >
              All questions
              <ArrowRight
                aria-hidden="true"
                size={18}
                weight="bold"
                className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
              />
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
