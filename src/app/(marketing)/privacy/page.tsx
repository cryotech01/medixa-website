import { PageHero } from '@/components/marketing/PageHero';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

// Legal text is published only after legal review (OD-23, design §4.1). Until then the page says so and stays out
// of search results and the sitemap.
export const metadata = pageMetadata({
  title: 'Privacy policy',
  description: 'The privacy policy of DOTMEDIXA is being prepared and will be published before the platform opens.',
  path: '/privacy',
  noindex: true,
});

export default function PrivacyPage() {
  return (
    <PageHero
      trail={[{ name: 'Privacy policy', path: '/privacy' }]}
      title="Privacy policy"
      lead={
        <p>
          Our privacy policy is being prepared and will be published here before the platform opens. Questions until
          then:{' '}
          <a className="font-medium text-primary underline underline-offset-4" href={`mailto:${site.supportEmail}`}>
            {site.supportEmail}
          </a>
          .
        </p>
      }
    />
  );
}
