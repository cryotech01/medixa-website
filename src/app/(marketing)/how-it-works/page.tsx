import { CallToAction } from '@/components/marketing/CallToAction';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { StepStory } from '@/components/marketing/StepStory';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { site } from '@/content/site';
import { jobSteps } from '@/content/steps';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'How it works',
  description:
    'How a job works on DOTMEDIXA: post the fault, verified engineers reply with availability and charge, you choose, we introduce you on one call.',
  path: '/how-it-works',
});

const roles = [
  {
    who: 'The hospital or centre',
    does: 'Posts the job, asks questions, chooses an engineer, pays the engineer, closes the job.',
  },
  {
    who: 'The engineer',
    does: 'Responds with availability and charge, answers questions, does the work, records the outcome.',
  },
  {
    who: `${site.name}`,
    does: 'Verifies both sides, introduces you on one call, keeps the record. Never does the work or takes payment.',
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'How it works', path: '/how-it-works' }]}
        eyebrow="How it works"
        title="Six steps from a fault to a closed job."
        lead={
          <p>
            Everything between the hospital and the engineer happens on the platform and in writing, until our
            coordinator introduces you. After that, you agree the work directly.
          </p>
        }
      />

      <section aria-labelledby="flow-heading" className="container-page py-16 sm:py-24">
        <h2 id="flow-heading" className="sr-only">
          The steps
        </h2>
        <StepStory steps={jobSteps} detailed />
      </section>

      <section aria-labelledby="roles-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading id="roles-heading" eyebrow="Who does what" title="Three parties, clear roles." />
          <dl className="mt-12 grid gap-4 md:grid-cols-3" data-reveal-stagger>
            {roles.map((role) => (
              <div key={role.who} className="lift rounded-xl border-t-4 border-t-primary bg-surface p-6">
                <dt className="text-lg font-semibold text-ink">{role.who}</dt>
                <dd className="mt-2 text-muted">{role.does}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="types-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="types-heading" eyebrow="Kinds of job" title="Four kinds of job." />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal-stagger>
          {site.jobTypes.map((type) => (
            <li key={type.name} className="rounded-xl border border-divider bg-surface p-6">
              <h3 className="font-semibold text-ink">{type.name}</h3>
              <p className="mt-2 text-sm text-muted">{type.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <RelatedPages paths={['/for-hospitals', '/for-engineers', '/verification']} />

      <CallToAction />
    </>
  );
}
