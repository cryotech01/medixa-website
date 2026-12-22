import { PageHero } from '@/components/marketing/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Security',
  description:
    'How to report a security problem to DOTMEDIXA, and how we protect accounts, documents and contact details.',
  path: '/security',
});

const measures = [
  'Phone numbers and email addresses are never shown on public pages.',
  'Verification documents are visible only to the staff who review them.',
  'Staff accounts require two-factor authentication.',
  'Every connection to the website and the platform is encrypted (HTTPS).',
];

const report = [
  'What you found, and the page or address where you found it.',
  'The steps to see it again, if you can.',
  'How we can reach you for questions.',
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'Security', path: '/security' }]}
        eyebrow="Security"
        title="Found a security problem? Tell us."
        lead={
          <p>
            Write to{' '}
            <a className="font-medium text-primary underline underline-offset-4" href={`mailto:${site.securityEmail}`}>
              {site.securityEmail}
            </a>
            . Please do not include passwords, one-time codes or other people’s personal data. Our contact details are
            also published in{' '}
            <a className="font-medium text-primary underline underline-offset-4" href="/.well-known/security.txt">
              security.txt
            </a>
            .
          </p>
        }
      />
      <section
        aria-labelledby="report-heading"
        className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16"
      >
        <div>
          <SectionHeading id="report-heading" title="What to include." />
          <ul className="mt-8 space-y-3" data-reveal-stagger>
            {report.map((line) => (
              <li key={line} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHeading id="measures-heading" title="How we protect you." />
          <ul className="mt-8 space-y-3" data-reveal-stagger>
            {measures.map((line) => (
              <li key={line} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
