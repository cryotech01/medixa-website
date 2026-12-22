import clsx from 'clsx';
import type { ReactNode } from 'react';

/** Eyebrow, heading and optional lead text at the top of a section. The red rule is the brand's accent line. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  inverse = false,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx('max-w-2xl', className)} data-reveal>
      {eyebrow ? (
        <p
          className={clsx(
            'text-sm font-semibold uppercase tracking-[0.14em]',
            inverse ? 'text-white/85' : 'text-primary',
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className={clsx('mt-3 text-[clamp(1.625rem,4vw,2.375rem)] font-bold', inverse ? 'text-white' : 'text-ink')}
      >
        {title}
      </h2>
      <span aria-hidden="true" className="mt-5 block h-1 w-12 rounded-full bg-accent" />
      {lead ? <p className={clsx('mt-5 text-lg', inverse ? 'text-white/85' : 'text-muted')}>{lead}</p> : null}
    </div>
  );
}
