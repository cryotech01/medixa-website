import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

// Legal text is published only after legal review (OD-23, design §4.1). Until then the page says so and stays out
// of search results and the sitemap.
export const metadata = pageMetadata({
  title: 'Terms of use',
  description: 'The terms of use of DOTMEDIXA are being prepared and will be published before the platform opens.',
  path: '/terms',
  noindex: true,
});

export default function TermsPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'Terms of use', path: '/terms' }]}
        title="Terms of use"
        lead={
          <p>
            Our terms of use are being prepared and will be published here before the platform opens. Questions until
            then: <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
          </p>
        }
      />
      <RelatedPages paths={['/security', '/faq', '/contact']} />
    </>
  );
}
