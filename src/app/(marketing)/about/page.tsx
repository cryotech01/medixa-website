import { CallToAction } from '@/components/marketing/CallToAction';
import { CityCards } from '@/components/marketing/CityCards';
import { PageHero } from '@/components/marketing/PageHero';
import { RelatedPages } from '@/components/marketing/RelatedPages';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cityList } from '@/content/cities';
import { photos } from '@/content/media';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata = pageMetadata({
  title: 'About',
  description:
    'DOTMEDIXA, a Medis Group LLP venture, connects hospitals and diagnostic centres with verified imaging service engineers. Starting in Pune and Mumbai.',
  path: '/about',
});

const principles = [
  {
    title: 'Verified, not just listed',
    text: 'A name in a directory is not enough for a machine that patients depend on. Every engineer is checked before they can respond.',
  },
  {
    title: 'Private by default',
    text: 'No phone numbers on the website and no public ratings. Introductions happen on one call with our coordinator.',
  },
  {
    title: 'Fair to both sides',
    text: 'Engineers set their own charge. Hospitals choose freely and pay the engineer directly. We stay out of the money.',
  },
  {
    title: 'Everything on record',
    text: 'Questions, answers and outcomes are written down on the job, so both sides can rely on what was agreed.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        trail={[{ name: 'About', path: '/about' }]}
        eyebrow={`About ${site.name}`}
        title="Imaging equipment service, made easier to find and to trust."
        lead={
          <p>
            {site.name} is a {site.legalName} venture. When an imaging machine goes down, finding the right engineer
            often depends on phone calls and word of mouth. We are building one place where hospitals and diagnostic
            centres meet verified service engineers, starting in {cityList()}.
          </p>
        }
        photo={photos.about}
      />

      <section aria-labelledby="principles-heading" className="container-page py-16 sm:py-24">
        <SectionHeading id="principles-heading" eyebrow="What we stand for" title="Four principles." />
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2" data-reveal-stagger>
          {principles.map((principle, index) => (
            <li key={principle.title} className="border-t-2 border-ink pt-5">
              <span aria-hidden="true" className="text-sm font-bold text-accent">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 text-xl font-semibold text-ink">{principle.title}</h3>
              <p className="mt-2 text-muted">{principle.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="growth-heading" className="bg-surface-alt">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading
            id="growth-heading"
            eyebrow="Where we are going"
            title={`${cityList()} first. Then the rest of India.`}
            lead="We open one city at a time, so each one starts with verified engineers ready to respond."
          />
          <div className="mt-12">
            <CityCards />
          </div>
        </div>
      </section>

      <RelatedPages paths={['/verification', '/cities', '/contact']} />

      <CallToAction />
    </>
  );
}
