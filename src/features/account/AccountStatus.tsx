import { CheckCircle, MinusCircle } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { Panel } from '@/components/app/Panel';
import type { User } from '@/lib/session/session';

/** What is set up and what is not, each open point with the page where it is done. */
export function AccountStatus({ user }: { user: User }) {
  const statuses = [
    { name: 'Email address', done: user.emailVerified, words: user.emailVerified ? 'Confirmed' : 'Not confirmed' },
    { name: 'Mobile number', done: user.phoneConfirmed, words: user.phoneConfirmed ? 'Confirmed' : 'Not confirmed' },
    {
      name: 'Two-factor sign-in',
      done: user.twoFactorEnabled,
      words: user.twoFactorEnabled ? 'On' : 'Off',
      next: { href: '/app/security', label: 'Turn it on' },
    },
  ];
  return (
    <Panel title="Account status">
      <dl className="divide-y divide-divider">
        {statuses.map(({ name, done, words, next }) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 sm:px-6">
            <dt>{name}</dt>
            <dd className="flex flex-wrap items-center gap-x-4">
              <span className={`inline-flex items-center gap-2 font-semibold ${done ? 'text-success' : 'text-muted'}`}>
                {done ? (
                  <CheckCircle aria-hidden="true" size={20} weight="bold" />
                ) : (
                  <MinusCircle aria-hidden="true" size={20} weight="bold" />
                )}
                {words}
              </span>
              {next && !done ? (
                <Link href={next.href} className="text-link inline-flex min-h-11 items-center">
                  {next.label}
                </Link>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
