import type { ReactNode } from 'react';

/** A short status in a pill, with a dot that pulses three times and then rests (UI brief §4, WCAG 2.2.2). */
export function StatusPill({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex animate-pop items-center gap-2.5 rounded-full border border-primary/15 bg-primary-soft px-3.5 py-1.5 text-sm font-semibold text-primary">
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary" />
        <span className="relative size-2 rounded-full bg-primary" />
      </span>
      {children}
    </p>
  );
}
