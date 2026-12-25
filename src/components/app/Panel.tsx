import { useId, type ReactNode } from 'react';

/** A white card with a heading: the building block of the app's pages. */
export function Panel({ title, lead, children }: { title: string; lead?: string | undefined; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 rounded-lg border border-divider bg-surface">
      <div className="border-b border-divider px-5 py-4 sm:px-6">
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        {lead ? <p className="mt-1 text-sm text-muted">{lead}</p> : null}
      </div>
      {children}
    </section>
  );
}
