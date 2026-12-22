import { CurrencyInr, EyeSlash, Phone, ShieldCheck } from '@phosphor-icons/react/dist/ssr';

const responses = [
  { who: 'Verified service engineer', when: 'Can come today, 4 pm', delay: '900ms' },
  { who: 'Verified service engineer', when: 'Can come tomorrow, 10 am', delay: '1150ms' },
];

/**
 * An example of a posted job and its responses, drawn in HTML (nothing to download). It tells the product's story in
 * one look: the job card appears, a scan line passes over it (three times, then stops), two responses rise in, and the
 * introduction chip lands last. Labelled as an example; no invented names, numbers or prices. CSS only, so the hero
 * needs no JavaScript; GSAP adds a slight drift on desktop scroll (data-drift).
 */
export function HeroJobCard() {
  return (
    <figure className="mx-auto w-full max-w-md lg:max-w-none" data-drift>
      <div className="relative">
        <div className="relative animate-rise overflow-hidden rounded-xl border border-divider bg-surface p-5 shadow-lg sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-scan bg-[linear-gradient(to_bottom,transparent_0%,rgb(0_91_150/0.07)_88%,rgb(0_91_150/0.45)_100%)]"
          />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]">
              <span className="rounded-full bg-accent px-3 py-1 text-white">Urgent</span>
              <span className="rounded-full bg-surface-alt px-3 py-1 text-ink">Breakdown repair</span>
            </div>
            <p className="mt-4 text-lg font-semibold text-ink">CT scanner stops mid-scan with an error</p>
            <p className="mt-1 text-sm text-muted">CT · Pune · Posted just now</p>
            <p className="mt-4 flex items-center gap-2 border-t border-divider pt-4 text-sm text-muted">
              <EyeSlash aria-hidden="true" size={18} className="shrink-0 text-primary" />
              Hospital name hidden until the introduction
            </p>
          </div>
        </div>

        <ul className="mt-3 space-y-3">
          {responses.map((response) => (
            <li
              key={response.when}
              className="flex animate-pop items-center gap-4 rounded-xl border border-divider bg-surface p-4 shadow-md"
              style={{ animationDelay: response.delay }}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <ShieldCheck aria-hidden="true" size={22} weight="bold" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{response.who}</span>
                <span className="block text-sm text-muted">{response.when}</span>
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                <CurrencyInr aria-hidden="true" size={16} weight="bold" />
                Quoted
              </span>
            </li>
          ))}
        </ul>

        <p
          className="mt-3 inline-flex animate-pop items-center gap-3 rounded-2xl bg-surface-dark sm:rounded-full py-2 pl-2 pr-5 text-sm font-semibold text-white shadow-lg sm:ml-8"
          style={{ animationDelay: '1500ms' }}
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-primary">
            <Phone aria-hidden="true" size={16} weight="bold" />
          </span>
          Our coordinator introduces you on one call
        </p>
      </div>

      <figcaption className="mt-4 text-sm text-muted">
        Example of a posted job and its responses. Phone numbers are never shown.
      </figcaption>
    </figure>
  );
}
