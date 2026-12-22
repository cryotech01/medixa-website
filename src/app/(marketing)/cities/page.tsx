import { CallToAction } from '@/components/marketing/CallToAction';
import { CityCards } from '@/components/marketing/CityCards';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cityList, plannedCities } from '@/content/cities';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'Cities',
  description: `Where DOTMEDIXA works: starting in ${cityList()}, opening across India one city at a time. Ask us to come to your city.`,
  path: '/cities',
});

export default function CitiesPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'Cities', path: '/cities' }]}
        eyebrow="Where we work"
        title={`Starting in ${cityList()}.`}
        lead={
          <p>
            We are opening {site.name} across India one city at a time, so every city starts with verified engineers
            ready to respond.
          </p>
        }
      />

      <section aria-labelledby="served-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="served-heading" eyebrow="Open first" title="Our launch cities." />
        <div className="mt-12">
          <CityCards />
        </div>
      </section>

      <section aria-labelledby="next-heading" className="bg-surface-alt">
        <div className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            id="next-heading"
            eyebrow="Coming next"
            title="Want us in your city?"
            lead={
              <>
                Hospitals, diagnostic centres and engineers can ask us to open in their city. Write to{' '}
                <a
                  className="font-medium text-primary underline underline-offset-4"
                  href={`mailto:${site.supportEmail}`}
                >
                  {site.supportEmail}
                </a>{' '}
                with your city and what you do. Requests help us decide where to go next.
              </>
            }
          />
          {plannedCities.length > 0 ? (
            <ul className="flex flex-wrap content-start gap-2 lg:pt-14" data-reveal-stagger>
              {plannedCities.map((city) => (
                <li key={city.slug} className="rounded-full border border-divider bg-surface px-4 py-2 font-medium">
                  {city.name}, {city.state}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <RelatedPages paths={['/for-hospitals', '/for-engineers', '/about']} />

      <CallToAction />
    </>
  );
}
