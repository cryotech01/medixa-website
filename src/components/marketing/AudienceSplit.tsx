import { ArrowRight, Hospital, Wrench } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import Link from 'next/link';

const audiences = [
  {
    icon: Hospital,
    rule: 'border-t-primary',
    title: 'Hospitals and diagnostic centres',
    href: '/for-hospitals',
    link: 'For hospitals',
    points: [
      'Post a fault on any imaging machine, free.',
      'Get availability and a quoted charge from verified engineers.',
      'Ask questions in writing before you choose.',
      'Keep every machine’s service history in one place.',
    ],
  },
  {
    icon: Wrench,
    rule: 'border-t-surface-dark',
    title: 'Service engineers and technicians',
    href: '/for-engineers',
    link: 'For engineers',
    points: [
      'See imaging jobs that match your skills in your city.',
      'Reply with your availability and your own charge.',
      'Get verified once; hospitals see your profile, not your number.',
      'Free at launch: responding costs nothing.',
    ],
  },
] as const;

/** The two audiences side by side (stacked on phones), each with its own page. */
export function AudienceSplit() {
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6" data-reveal-stagger>
      {audiences.map(({ icon: Icon, rule, title, href, link, points }) => (
        <article
          key={href}
          className={clsx('lift flex flex-col rounded-xl border border-t-4 border-divider bg-surface p-6 sm:p-8', rule)}
        >
          <span className="flex size-14 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Icon aria-hidden="true" size={28} weight="regular" />
          </span>
          <h3 className="mt-6 text-2xl font-bold text-ink">{title}</h3>
          <ul className="mt-4 flex-1 space-y-3 text-muted">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                {point}
              </li>
            ))}
          </ul>
          <Link
            href={href}
            className="group mt-6 inline-flex min-h-12 items-center gap-2 self-start font-semibold text-primary hover:text-primary-hover"
          >
            {link}
            <ArrowRight
              aria-hidden="true"
              size={18}
              weight="bold"
              className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
            />
          </Link>
        </article>
      ))}
    </div>
  );
}
