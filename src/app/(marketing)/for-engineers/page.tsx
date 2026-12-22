import { ChatCircleText, CurrencyInr, IdentificationCard, MapPin } from '@phosphor-icons/react/dist/ssr';

import { CallToAction } from '@/components/marketing/CallToAction';
import { FaqList } from '@/components/marketing/FaqList';
import { FeatureGrid } from '@/components/marketing/FeatureGrid';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { JsonLd } from '@/components/ui/JsonLd';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { config } from '@/config';
import { cityList, servedCities } from '@/content/cities';
import { faqGroups } from '@/content/faq';
import { photos } from '@/content/media';
import { site } from '@/content/site';
import { serviceJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

const description = `Find imaging equipment service work in ${cityList()}. Reply to hospitals with your availability and your own charge. Free for engineers at launch.`;

export const metadata = pageMetadata({
  title: 'For service engineers and technicians',
  description,
  path: '/for-engineers',
});

const features = [
  {
    icon: MapPin,
    title: 'Jobs that match you',
    text: 'See imaging jobs in your city for the kind of work you do, with the machine, the fault and the urgency.',
  },
  {
    icon: CurrencyInr,
    title: 'Your charge, your call',
    text: 'Reply with when you can come and what you will charge. The hospital pays you directly; we never touch the money.',
  },
  {
    icon: ChatCircleText,
    title: 'Questions in writing',
    text: 'Ask the hospital about the fault before you commit. Answers stay on the job for both of you.',
  },
  {
    icon: IdentificationCard,
    title: 'One verified profile',
    text: 'Get verified once. Hospitals see your profile and experience, never your phone number.',
  },
];

const roles = [
  {
    title: 'Service engineers',
    text: 'Respond to breakdown repairs, preventive maintenance, specialist and helper jobs. Post a job yourself when you need a helper or a specialist.',
    documents: [
      'Government photo ID (masked Aadhaar or PAN)',
      'A recent photograph',
      'Engineering degree or diploma',
      'Experience letters',
      'OEM training certificates, if you have them',
    ],
  },
  {
    title: 'Service technicians',
    text: 'Respond to preventive maintenance and helper jobs.',
    documents: [
      'Government photo ID (masked Aadhaar or PAN)',
      'A recent photograph',
      'ITI or diploma certificate, or an experience letter',
    ],
  },
];

const engineerQuestions = faqGroups.find((group) => group.id === 'engineers')?.items ?? [];

export default function ForEngineersPage() {
  return (
    <>
      <JsonLd
        data={serviceJsonLd(
          config.siteUrl,
          {
            name: 'Imaging equipment service work for engineers',
            description,
            path: '/for-engineers',
            audience: 'Medical imaging service engineers and technicians',
          },
          servedCities,
        )}
      />
      <PageHero
        trail={[{ name: 'For engineers', path: '/for-engineers' }]}
        eyebrow="For service engineers and technicians"
        title="Imaging service work, on your terms."
        lead={
          <p>
            Hospitals and diagnostic centres in {cityList()} post faults on CT, MRI, X-ray and other imaging machines.
            You reply with your availability and your charge. Free at launch.
          </p>
        }
        actions={
          <>
            <ButtonLink href={`mailto:${site.supportEmail}`} variant="inverse">
              Ask to join
            </ButtonLink>
            <ButtonLink href="/verification" variant="outline-inverse">
              How verification works
            </ButtonLink>
          </>
        }
        photo={photos.engineers}
      />

      <section aria-labelledby="features-heading" className="container-page py-16 sm:py-24">
        <SectionHeading
          id="features-heading"
          eyebrow="What you get"
          title="Work found for you, not by word of mouth."
        />
        <div className="mt-12">
          <FeatureGrid features={features} />
        </div>
      </section>

      <section aria-labelledby="roles-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading
            id="roles-heading"
            eyebrow="Who can join"
            title="Engineers and technicians, each with their own jobs."
            lead="You can create your profile and browse matching jobs straight away. To respond and be chosen, you need to be verified. Our team reviews these documents:"
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 md:gap-6" data-reveal-stagger>
            {roles.map((role) => (
              <article key={role.title} className="rounded-xl border border-divider bg-surface p-6 sm:p-8">
                <h3 className="text-xl font-semibold text-ink">{role.title}</h3>
                <p className="mt-2 text-muted">{role.text}</p>
                <h4 className="mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-ink">Documents</h4>
                <ul className="mt-3 space-y-2">
                  {role.documents.map((document) => (
                    <li key={document} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      {document}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="free-heading" className="container-page py-16 sm:py-24">
        <div
          className="grid gap-8 rounded-xl border border-divider p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center"
          data-reveal
        >
          <div>
            <h2 id="free-heading" className="text-[clamp(1.5rem,3.5vw,2rem)] font-bold text-ink">
              Free at launch. No payment screen anywhere.
            </h2>
            <p className="mt-3 max-w-2xl text-muted">
              Browsing jobs, responding, asking questions and keeping your profile cost nothing at launch.
            </p>
          </div>
          <ButtonLink href={`mailto:${site.supportEmail}`}>Ask to join</ButtonLink>
        </div>
      </section>

      <section aria-labelledby="engineer-faq-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading id="engineer-faq-heading" eyebrow="Questions" title="What engineers ask us." />
          <div className="mt-10 max-w-4xl" data-reveal>
            <FaqList items={engineerQuestions} />
          </div>
        </div>
      </section>

      <RelatedPages paths={['/verification', '/how-it-works', '/faq']} />

      <CallToAction />
    </>
  );
}
