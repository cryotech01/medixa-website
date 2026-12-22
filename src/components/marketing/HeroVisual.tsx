import { Bell, Check, CurrencyInr, EyeSlash, ShieldCheck } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';

const stages = ['Posted', 'Responses', 'Chosen', 'Introduced'];

const details = [
  { label: 'Machine', value: 'CT scanner' },
  { label: 'Job type', value: 'Breakdown repair' },
  { label: 'City', value: 'Pune' },
  { label: 'Urgency', value: 'Urgent', urgent: true },
];

const responses = [
  { when: 'Can come today, 4 pm', delay: '1000ms' },
  { when: 'Can come tomorrow, 10 am', delay: '1250ms' },
];

/**
 * The hero's example screen (UI brief §3): one job as the platform shows it to the hospital, with its progress, the
 * engineers' responses and two floating notes. Drawn in HTML (nothing to download), labelled as an example, and free of
 * invented names, numbers or prices. CSS entrance only: the panel rises, the progress line draws, responses and notes
 * pop in, and a scan line passes three times. GSAP adds a slight drift on desktop scroll (data-drift).
 */
export function HeroVisual() {
  return (
    <figure className="relative mx-auto w-full max-w-lg sm:mt-8 lg:mt-0 lg:max-w-none" data-drift>
      <div className="relative">
        <div className="relative animate-rise overflow-hidden rounded-2xl bg-surface shadow-[0_24px_60px_rgb(0_30_60/0.35)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 animate-scan bg-[linear-gradient(to_bottom,transparent_0%,rgb(0_91_150/0.06)_88%,rgb(0_91_150/0.4)_100%)]"
          />

          <div className="flex items-center justify-between gap-4 border-b border-divider px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Your job</p>
              <p className="truncate text-base font-bold text-ink sm:text-lg">CT scanner stops mid-scan</p>
            </div>
            <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Open
            </span>
          </div>

          <div className="space-y-5 px-5 py-5 sm:px-6">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {details.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted">{item.label}</dt>
                  <dd className={clsx('font-semibold', item.urgent ? 'text-accent' : 'text-ink')}>{item.value}</dd>
                </div>
              ))}
            </dl>

            <div>
              <div className="relative grid grid-cols-4">
                <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-2.5 h-0.5 bg-divider" />
                <span
                  aria-hidden="true"
                  className="absolute left-[12.5%] top-2.5 h-0.5 w-1/4 origin-left animate-draw bg-primary"
                />
                {stages.map((stage, index) => (
                  <div key={stage} className="relative flex flex-col items-center gap-1.5">
                    <span
                      className={clsx(
                        'flex size-5 items-center justify-center rounded-full ring-4 ring-surface',
                        index < 2 ? 'bg-primary text-white' : 'border-2 border-divider bg-surface',
                      )}
                    >
                      {index < 2 ? <Check aria-hidden="true" size={11} weight="bold" /> : null}
                    </span>
                    <span className={clsx('text-xs', index < 2 ? 'font-semibold text-ink' : 'text-muted')}>
                      {stage}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <ul className="space-y-2.5">
              {responses.map((response) => (
                <li
                  key={response.when}
                  className="flex animate-pop items-center gap-3 rounded-xl border border-divider p-3"
                  style={{ animationDelay: response.delay }}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <ShieldCheck aria-hidden="true" size={20} weight="bold" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold text-ink">Verified service engineer</span>
                    <span className="block text-muted">{response.when}</span>
                  </span>
                  <span className="flex items-center gap-0.5 text-sm font-semibold text-ink">
                    <CurrencyInr aria-hidden="true" size={14} weight="bold" />
                    Quoted
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          className="hidden animate-pop items-center gap-3 rounded-xl bg-surface p-3 pr-4 text-sm shadow-lg sm:absolute sm:-right-4 sm:-top-12 sm:flex lg:-right-6"
          style={{ animationDelay: '1600ms' }}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-white">
            <Bell aria-hidden="true" size={16} weight="bold" />
          </span>
          <span>
            <span className="block font-semibold text-ink">New response</span>
            <span className="block text-xs text-muted">Engineers reply with time and charge</span>
          </span>
        </p>

        <p
          className="hidden animate-pop items-center gap-3 rounded-xl bg-surface-dark p-3 pr-4 text-sm text-white shadow-lg sm:absolute sm:-bottom-11 sm:-left-4 sm:flex lg:-left-8"
          style={{ animationDelay: '1900ms' }}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary">
            <EyeSlash aria-hidden="true" size={16} weight="bold" />
          </span>
          <span>
            <span className="block font-semibold">Your name stays hidden</span>
            <span className="block text-xs text-white/80">Until our coordinator introduces you</span>
          </span>
        </p>
      </div>

      <figcaption className="mt-5 text-sm text-white/80 sm:mt-16">
        Example screen. Phone numbers are never shown.
      </figcaption>
    </figure>
  );
}
