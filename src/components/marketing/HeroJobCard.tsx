import { CurrencyInr, EyeSlash, ShieldCheck } from '@phosphor-icons/react/dist/ssr';

const responses = [
  { who: 'Verified service engineer', when: 'Can come today, 4 pm' },
  { who: 'Verified service engineer', when: 'Can come tomorrow, 10 am' },
];

/**
 * An example of a posted job and its responses, drawn in HTML (no image to download). Shows the product's core
 * idea at a glance; it is labelled as an example and contains no invented names, numbers or prices. The rows rise in
 * with a short CSS animation, so the hero needs no JavaScript.
 */
export function HeroJobCard() {
  return (
    <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div aria-hidden="true" className="absolute -inset-3 -z-10 rounded-[20px] bg-surface-alt sm:-inset-5" />
      <div className="animate-rise rounded-lg border border-divider bg-surface p-5 shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]">
          <span className="rounded-full bg-accent px-3 py-1 text-white">Urgent</span>
          <span className="rounded-full bg-surface-alt px-3 py-1 text-ink">Breakdown repair</span>
        </div>
        <p className="mt-4 text-lg font-semibold text-ink">CT scanner stops mid-scan with an error</p>
        <p className="mt-1 text-sm text-muted">CT · Pune</p>
        <p className="mt-4 flex items-center gap-2 border-t border-divider pt-4 text-sm text-muted">
          <EyeSlash aria-hidden="true" size={18} className="shrink-0 text-primary" />
          Hospital name hidden until the introduction
        </p>
      </div>

      <ul className="mt-3 space-y-3">
        {responses.map((response, index) => (
          <li
            key={response.when}
            className="animate-rise flex items-center gap-4 rounded-lg border border-divider bg-surface p-4 shadow-sm"
            style={{ animationDelay: `${350 + index * 250}ms` }}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-alt text-primary">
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
      <figcaption className="mt-4 text-sm text-muted">
        Example of a posted job and its responses. Phone numbers are never shown.
      </figcaption>
    </figure>
  );
}
