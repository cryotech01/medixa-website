import type { ReactNode } from 'react';

/** Names and values in a Panel. An empty value says so. */
export function Facts({ facts, children }: { facts: readonly (readonly [string, ReactNode])[]; children?: ReactNode }) {
  return (
    <dl className="divide-y divide-divider">
      {facts.map(([name, value]) => (
        <div key={name} className="px-5 py-3 sm:px-6">
          <dt className="text-sm text-muted">{name}</dt>
          <dd className={value ? 'whitespace-pre-line break-words font-medium' : 'text-muted'}>
            {value || 'Not filled in'}
          </dd>
        </div>
      ))}
      {children}
    </dl>
  );
}
