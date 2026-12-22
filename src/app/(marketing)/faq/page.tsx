import { CallToAction } from '@/components/marketing/CallToAction';
import { FaqList } from '@/components/marketing/FaqList';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { JsonLd } from '@/components/ui/JsonLd';
import { allFaqItems, faqGroups } from '@/content/faq';
import { site } from '@/content/site';
import { faqJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Frequently asked questions',
  description:
    'Honest answers about DOTMEDIXA: what it costs, who does the work, how engineers are verified, why phone numbers are hidden and where we work.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(allFaqItems)} />
      <PageHero
        trail={[{ name: 'FAQ', path: '/faq' }]}
        eyebrow="Questions"
        title="Frequently asked questions."
        lead={
          <p>
            Not answered here? Write to <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
          </p>
        }
      />

      <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Topics" className="lg:sticky lg:top-32 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {faqGroups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-divider px-4 text-sm font-medium text-ink hover:border-primary hover:text-primary lg:rounded-md lg:border-0 lg:px-0"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-14">
          {faqGroups.map((group) => (
            <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-28">
              <h2 id={`${group.id}-heading`} className="mb-4 text-2xl font-bold text-ink">
                {group.title}
              </h2>
              <FaqList items={group.items} />
            </section>
          ))}
        </div>
      </div>

      <RelatedPages paths={['/how-it-works', '/verification', '/contact']} />

      <CallToAction />
    </>
  );
}
