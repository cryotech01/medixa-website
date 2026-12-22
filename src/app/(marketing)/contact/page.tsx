import { EnvelopeSimple, ShieldCheck } from '@phosphor-icons/react/dist/ssr';

import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Write to DOTMEDIXA: support@dotmedixa.com for joining, questions and new cities; security@dotmedixa.com to report a security problem.',
  path: '/contact',
});

const channels = [
  {
    icon: EnvelopeSimple,
    title: 'Support',
    email: site.supportEmail,
    text: 'Joining as a hospital, centre or engineer, questions about how it works, and requests to bring us to your city.',
  },
  {
    icon: ShieldCheck,
    title: 'Security',
    email: site.securityEmail,
    text: 'Report a security problem with the website or the platform. Never include passwords or one-time codes.',
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'Contact', path: '/contact' }]}
        eyebrow="Contact"
        title="Write to us."
        lead={<p>We answer by email. Tell us who you are, your city and what you need, and we will reply.</p>}
      />
      <section aria-label="Email addresses" className="container-page py-16 sm:py-24">
        <ul className="grid gap-5 md:grid-cols-2 md:gap-6" data-reveal-stagger>
          {channels.map(({ icon: ChannelIcon, title, email, text }) => (
            <li key={email} className="flex flex-col rounded-xl border border-divider bg-surface p-6 sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <ChannelIcon aria-hidden="true" size={26} />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-ink">{title}</h2>
              <p className="mt-2 flex-1 text-muted">{text}</p>
              <a
                href={`mailto:${email}`}
                className="mt-6 inline-flex min-h-12 items-center break-all text-lg font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
              >
                {email}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <RelatedPages paths={['/faq', '/how-it-works', '/security']} />
    </>
  );
}
