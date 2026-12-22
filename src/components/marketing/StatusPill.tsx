import clsx from 'clsx';
import type { ReactNode } from 'react';

/**
 * A short status in a pill, with a dot that pulses three times and then rests (UI brief §4, WCAG 2.2.2).
 * `inverse` is for the blue hero: white text on a translucent white pill.
 */
export function StatusPill({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return (
    <p
      className={clsx(
        'inline-flex animate-pop items-center gap-2.5 rounded-full px-3.5 py-1.5 text-sm font-semibold',
        inverse
          ? 'bg-white/10 text-white ring-1 ring-white/25'
          : 'border border-primary/15 bg-primary-soft text-primary',
      )}
    >
      <span aria-hidden="true" className="relative flex size-2">
        <span
          className={clsx('absolute inset-0 animate-pulse-ring rounded-full', inverse ? 'bg-white' : 'bg-primary')}
        />
        <span className={clsx('relative size-2 rounded-full', inverse ? 'bg-white' : 'bg-primary')} />
      </span>
      {children}
    </p>
  );
}
