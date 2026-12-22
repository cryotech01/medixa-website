import { Check } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AudienceSplit } from '@/components/marketing/AudienceSplit';
import { CallToAction } from '@/components/marketing/CallToAction';
import { EquipmentList } from '@/components/marketing/EquipmentList';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { StepStory } from '@/components/marketing/StepStory';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { JsonLd } from '@/components/ui/JsonLd';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { config } from '@/config';
import { findServedCity, isIndexable, servedCities } from '@/content/cities';
import { site } from '@/content/site';
import { jobSteps } from '@/content/steps';
import { serviceJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

// One page per served city, built at export time. A city added to src/content/cities.ts gets its page here.
export const dynamicParams = false;

export function generateStaticParams() {
  return servedCities.map((city) => ({ city: city.slug }));
}

interface Props {
  params: Promise<{ city: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = findServedCity((await params).city);
  if (!city) return {};
  return pageMetadata({
    title: `Imaging equipment service in ${city.name}`,
    description: `Hospitals and diagnostic centres in ${city.name} post faults on CT, MRI, X-ray and other imaging machines. Verified engineers reply with availability and charge.`,
    path: `/cities/${city.slug}`,
    // Design Q6: a city page is indexed only once it carries real local content.
    noindex: !isIndexable(city),
  });
}

export default async function CityPage({ params }: Props) {
  const city = findServedCity((await params).city);
  if (!city) notFound();

  const path = `/cities/${city.slug}`;
  return (
    <>
      <JsonLd
        data={serviceJsonLd(
          config.siteUrl,
          {
            name: `Imaging equipment service requests in ${city.name}`,
            description: city.summary,
            path,
            audience: 'Hospitals, diagnostic centres and imaging service engineers',
          },
          [city],
        )}
      />
      <PageHero
        trail={[
          { name: 'Cities', path: '/cities' },
          { name: city.name, path },
        ]}
        eyebrow={`${city.name}, ${city.state} · ${city.status === 'live' ? 'Live' : 'Launching'}`}
        title={`Imaging equipment service in ${city.name}.`}
        lead={<p>{city.summary}</p>}
        actions={
          <>
            <ButtonLink href="/for-hospitals" variant="inverse">
              For hospitals
            </ButtonLink>
            <ButtonLink href="/for-engineers" variant="outline-inverse">
              For engineers
            </ButtonLink>
          </>
        }
      />

      {city.localDetails.length > 0 ? (
        <section aria-labelledby="local-heading" className="container-page py-16 sm:py-24">
          <SectionHeading id="local-heading" eyebrow={city.name} title={`${site.name} in ${city.name}.`} />
          <ul className="mt-10 max-w-3xl space-y-3" data-reveal-stagger>
            {city.localDetails.map((detail) => (
              <li key={detail} className="flex gap-3">
                <Check aria-hidden="true" size={20} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                {detail}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="equipment-heading" className="border-y border-divider bg-surface-alt">
        <div className="container-page grid gap-6 py-10 sm:py-12 lg:grid-cols-[16rem_1fr] lg:items-center lg:gap-12">
          <h2 id="equipment-heading" className="text-lg font-semibold text-ink" data-reveal>
            Equipment covered in {city.name}
          </h2>
          <EquipmentList />
        </div>
      </section>

      <section aria-labelledby="audiences-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="audiences-heading" eyebrow={city.name} title="For hospitals and for engineers." />
        <div className="mt-12">
          <AudienceSplit />
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="bg-primary-soft">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading id="steps-heading" eyebrow="How it works" title={`A job in ${city.name}, step by step.`} />
          <div className="mt-12">
            <StepStory steps={jobSteps} />
          </div>
        </div>
      </section>

      <RelatedPages paths={['/how-it-works', '/verification', '/faq']} />

      <CallToAction />
    </>
  );
}
