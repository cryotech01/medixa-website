import {
  ChatCircleText,
  ClipboardText,
  EyeSlash,
  FileText,
  PhoneSlash,
  UserCheck,
} from '@phosphor-icons/react/dist/ssr';

import { CallToAction } from '@/components/marketing/CallToAction';
import { FaqList } from '@/components/marketing/FaqList';
import { FeatureGrid } from '@/components/marketing/FeatureGrid';
import { PageHero } from '@/components/marketing/PageHero';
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

const description = `Post a fault on a CT, MRI, X-ray or other imaging machine. Verified engineers in ${cityList()} reply with availability and charge. Free for hospitals.`;

export const metadata = pageMetadata({
  title: 'For hospitals and diagnostic centres',
  description,
  path: '/for-hospitals',
});

const features = [
  {
    icon: ClipboardText,
    title: 'Post a job in minutes',
    text: 'Pick the machine, describe the fault, set the urgency. Add photos if they help. Post as many jobs as you need.',
  },
  {
    icon: UserCheck,
    title: 'Responses from verified engineers',
    text: 'Only engineers whose identity and qualifications we have checked can respond. Each response gives availability and a charge.',
  },
  {
    icon: ChatCircleText,
    title: 'Ask before you choose',
    text: 'Questions about the price or the work are asked and answered in writing on the job, so everything is on record.',
  },
  {
    icon: FileText,
    title: 'Your machines and their history',
    text: 'Keep a register of your equipment. Every job on a machine is added to its service history.',
  },
];

const privacy = [
  {
    icon: EyeSlash,
    title: 'Your name stays hidden',
    text: 'Engineers see the machine, the fault, the city and the urgency. Only the engineer you choose learns who you are, at the introduction.',
  },
  {
    icon: PhoneSlash,
    title: 'No phone numbers on the website',
    text: 'Nobody’s number is shown. Our coordinator introduces you on one call, then leaves you to agree the work directly.',
  },
];

const organizationChecks = [
  'Your registration details are recorded.',
  'Your address matches the registration.',
  'We call your organization on its public phone number.',
  'We confirm that the person who signed up works for you.',
  'We check the organization is not already registered.',
];

const hospitalQuestions = faqGroups.find((group) => group.id === 'hospitals')?.items ?? [];

export default function ForHospitalsPage() {
  return (
    <>
      <JsonLd
        data={serviceJsonLd(
          config.siteUrl,
          {
            name: 'Imaging equipment service requests',
            description,
            path: '/for-hospitals',
            audience: 'Hospitals and diagnostic centres',
          },
          servedCities,
        )}
      />
      <PageHero
        trail={[{ name: 'For hospitals', path: '/for-hospitals' }]}
        eyebrow="For hospitals and diagnostic centres"
        title="A down machine is lost scans. Find a verified engineer fast."
        lead={
          <p>
            Post the fault once. Verified service engineers in {cityList()} reply with when they can come and what they
            will charge. You compare, choose one, and pay them directly. {site.name} is free for hospitals and
            diagnostic centres.
          </p>
        }
        actions={
          <>
            <ButtonLink href={`mailto:${site.supportEmail}`}>Ask to join</ButtonLink>
            <ButtonLink href="/how-it-works" variant="secondary">
              How it works
            </ButtonLink>
          </>
        }
        photo={photos.hospitals}
      />

      <section aria-labelledby="features-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="features-heading" eyebrow="What you get" title="Everything a service request needs." />
        <div className="mt-12">
          <FeatureGrid features={features} />
        </div>
      </section>

      <section aria-labelledby="job-types-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading
            id="job-types-heading"
            eyebrow="Kinds of job"
            title="From a breakdown to planned maintenance."
          />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2" data-reveal-stagger>
            {site.jobTypes.map((type) => (
              <li key={type.name} className="rounded-lg border border-divider bg-surface p-6">
                <h3 className="text-lg font-semibold text-ink">{type.name}</h3>
                <p className="mt-2 text-muted">{type.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="privacy-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="privacy-heading" eyebrow="Privacy" title="You decide who learns your name." />
        <div className="mt-12">
          <FeatureGrid features={privacy} />
        </div>
      </section>

      <section aria-labelledby="org-verification-heading" className="border-t border-divider">
        <div className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            id="org-verification-heading"
            eyebrow="Verification"
            title="We verify your organization once."
            lead="You can post jobs and choose an engineer straight away. Before our coordinator makes your first introduction, we check:"
          />
          <ol className="space-y-4 lg:pt-14" data-reveal-stagger>
            {organizationChecks.map((check, index) => (
              <li key={check} className="flex gap-4 rounded-lg bg-surface-alt p-5">
                <span aria-hidden="true" className="font-bold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {check}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="hospital-faq-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading id="hospital-faq-heading" eyebrow="Questions" title="What hospitals ask us." />
          <div className="mt-10 max-w-4xl" data-reveal>
            <FaqList items={hospitalQuestions} />
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
