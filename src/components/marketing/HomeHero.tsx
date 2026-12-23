import { cityList } from '@/content/cities';
import { heroPicture } from '@/content/media';

import { ButtonLink } from '../ui/ButtonLink';

const srcSet = (format: string) => heroPicture.widths.map((w) => `${heroPicture.file}-${w}.${format} ${w}w`).join(', ');

/** Wider than the space it fills, because the picture is cropped at the sides to fill the height. */
const sizes = '(min-width: 64rem) 80vw, 130vw';

const facts = ['Free for hospitals and centres', 'Verified engineers only', 'No phone numbers shared'];

/**
 * The home page hero (UI brief §8): flat Medical Blue with one large picture that runs to the edge of the screen, white
 * text (7.15:1) beside it, and three facts on a ruled line below. On phones the picture sits under the text. The text
 * always stands on solid blue, so its contrast never depends on the picture. Nothing here is animated.
 */
export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-white">
      <div className="container-page">
        <div className="pb-14 pt-12 sm:pt-16 lg:flex lg:min-h-[32rem] lg:max-w-[33rem] lg:flex-col lg:justify-center lg:py-16">
          <p className="font-semibold">Opening soon in {cityList()}</p>
          <h1 className="mt-4 max-w-[17ch] text-[clamp(2.375rem,5.4vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em]">
            Verified engineers for your imaging machines.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg lg:max-w-[30rem] text-white/90">
            Post a fault on a CT, MRI or X-ray machine. Verified service engineers reply with their availability and
            their charge. You choose one, and we introduce you on a call.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/for-hospitals" variant="inverse">
              I run a hospital or centre
            </ButtonLink>
            <ButtonLink href="/for-engineers" variant="outline-inverse">
              I am a service engineer
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="relative -z-10 h-64 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[66%]">
        {/* next/image cannot offer two formats in a static export. AVIF is smallest; WebP is for older iPhones. */}
        <picture>
          <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
          <img
            src={`${heroPicture.file}-${heroPicture.width}.webp`}
            srcSet={srcSet('webp')}
            sizes={sizes}
            alt={heroPicture.alt}
            width={heroPicture.width}
            height={heroPicture.height}
            fetchPriority="high"
            className="size-full object-cover object-right"
          />
        </picture>
        {/* Medical Blue, solid behind the text and slowly turning transparent across the picture. */}
        <div aria-hidden="true" className="hero-fade absolute inset-0 hidden lg:block" />
      </div>
      <div aria-hidden="true" className="hero-grid absolute inset-0 -z-10" />

      <div className="border-t border-white/25 bg-primary-hover">
        <ul className="container-page grid divide-y divide-white/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {facts.map((fact) => (
            <li key={fact} className="py-4 font-semibold sm:px-6 sm:py-5 sm:first:pl-0">
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
