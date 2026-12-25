import Image from 'next/image';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { loginPicture } from '@/content/media';
import { site } from '@/content/site';

const srcSet = (format: string) =>
  loginPicture.widths.map((w) => `${loginPicture.file}-${w}.${format} ${w}w`).join(', ');

/** A little wider than the panel, because the picture is cropped to fill its height. */
const sizes = '55vw';

/** Facts the public site states too (UI brief §9). */
const facts = [
  'One account for hospitals, centres and engineers',
  'Free for hospitals and centres',
  'No phone numbers shared',
];

/**
 * The blue half of the sign-in pages on wide screens (UI brief §9), an echo of the home hero. It stays in place while
 * the form changes. The picture loads lazily, so phones, which never show the panel, never download it.
 */
export function BrandPanel() {
  return (
    <aside
      aria-label={`About ${site.name}`}
      className="sticky top-0 isolate hidden h-dvh min-h-[36rem] flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex xl:p-14"
    >
      <div aria-hidden="true" className="panel-picture-area absolute inset-x-0 top-0 -z-10">
        <picture>
          <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
          <img
            src={`${loginPicture.file}-${loginPicture.width}.webp`}
            srcSet={srcSet('webp')}
            sizes={sizes}
            alt=""
            width={loginPicture.width}
            height={loginPicture.height}
            loading="lazy"
            className="panel-picture size-full object-cover object-[62%_50%]"
          />
        </picture>
        <div className="panel-fade absolute inset-0" />
      </div>
      <div aria-hidden="true" className="panel-grid absolute inset-0 -z-10" />

      <DocumentLink href="/" aria-label={`${site.name} home`} className="on-blue inline-flex self-start">
        <Image
          src="/brand/logo-horizontal-white.svg"
          alt=""
          width={200}
          height={44}
          className="h-11 w-auto"
          unoptimized
        />
      </DocumentLink>

      <div className="step-in">
        <p className="max-w-[15ch] text-[clamp(2rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.02em]">
          Verified engineers for your imaging machines.
        </p>
        <ul className="mt-8 divide-y divide-white/25 border-y border-white/25">
          {facts.map((fact) => (
            <li key={fact} className="py-3.5 font-semibold">
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
