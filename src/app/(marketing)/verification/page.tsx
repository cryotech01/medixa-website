import { Buildings, IdentificationCard, LockKey } from '@phosphor-icons/react/dist/ssr';

import { CallToAction } from '@/components/marketing/CallToAction';
import { NumberedChecks } from '@/components/marketing/NumberedChecks';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { photos } from '@/content/media';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Verification',
  description:
    'How DOTMEDIXA checks every engineer’s identity and qualifications, and verifies each hospital and diagnostic centre before its first introduction.',
  path: '/verification',
});

const professionalChecks = [
  {
    title: 'Identity',
    items: ['Government photo ID: masked Aadhaar or PAN', 'A recent photograph, matched with the ID'],
  },
  {
    title: 'Engineers',
    items: [
      'Engineering degree or diploma',
      'Experience letters from employers or OEMs',
      'OEM training certificates, with their expiry date',
    ],
  },
  { title: 'Technicians', items: ['ITI or diploma certificate, or an experience letter from an employer'] },
];

const organizationChecks = [
  'The registration details are recorded.',
  'The address matches the registration.',
  'We call the organization on its public phone number.',
  'We confirm the person who signed up works there.',
  'We check it is not registered twice.',
];

export default function VerificationPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'Verification', path: '/verification' }]}
        eyebrow="Trust"
        title="Both sides verified, by people."
        lead={
          <p>
            Every engineer is checked before they can respond to a job, and every hospital or centre before its first
            introduction. Our staff review each document; nothing is approved automatically.
          </p>
        }
        photo={photos.verification}
      />

      <section aria-labelledby="professionals-heading" className="container-page py-16 sm:py-24">
        <div className="flex items-start gap-5">
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary sm:flex">
            <IdentificationCard aria-hidden="true" size={26} />
          </span>
          <SectionHeading
            id="professionals-heading"
            eyebrow="Engineers and technicians"
            title="What we check for professionals."
            lead="Professionals can create a profile and browse jobs straight away. Responding to a job and being chosen need verification."
          />
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3" data-reveal-stagger>
          {professionalChecks.map((group) => (
            <div key={group.title} className="rounded-xl border border-divider bg-surface p-6">
              <h3 className="text-lg font-semibold text-ink">{group.title}</h3>
              <ul className="mt-4 space-y-2">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="organizations-heading" className="bg-surface-alt">
        <div className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="flex items-start gap-5">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary sm:flex">
              <Buildings aria-hidden="true" size={26} />
            </span>
            <SectionHeading
              id="organizations-heading"
              eyebrow="Hospitals and diagnostic centres"
              title="What we check for organizations."
              lead="Once, before our coordinator makes the first introduction. Until then, the organization can post jobs and receive responses."
            />
          </div>
          <div className="lg:pt-14">
            <NumberedChecks checks={organizationChecks} />
          </div>
        </div>
      </section>

      <section aria-labelledby="documents-heading" className="container-page py-16 sm:py-24">
        <div
          className="flex flex-col items-start gap-5 rounded-2xl border border-primary/15 bg-primary-soft p-6 sm:flex-row sm:p-10"
          data-reveal
        >
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <LockKey aria-hidden="true" size={28} />
          </span>
          <div>
            <h2 id="documents-heading" className="text-[clamp(1.5rem,3.5vw,2rem)] font-bold text-ink">
              Your documents stay private.
            </h2>
            <p className="mt-4 text-lg text-muted">
              Documents you upload are seen only by {site.name} staff who verify them. Hospitals see that you are
              verified, not your documents.
            </p>
          </div>
        </div>
      </section>

      <RelatedPages paths={['/for-engineers', '/security', '/faq']} />

      <CallToAction />
    </>
  );
}
