'use client';

import { useMutation } from '@tanstack/react-query';
import { Buildings, User as UserIcon, Wrench } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

import { organizationKind, roleName, useContexts, type WorkContext } from './useContexts';

const verification = {
  UNVERIFIED: 'Not verified yet',
  PENDING: 'Verification in progress',
  ESCALATED: 'Verification in progress',
  VERIFIED: 'Verified',
  REJECTED: 'Verification not accepted',
} as const;

type Choice = { type: 'ACCOUNT' } | { type: 'PROFESSIONAL' } | { type: 'ORGANIZATION'; organizationId: string };

function describe(context: WorkContext) {
  if (context.type === 'ORGANIZATION') {
    const { id, name, type, status, verificationStatus } = context.organization;
    return {
      key: id,
      href: `/app?org=${id}`,
      icon: Buildings,
      name,
      facts: `${organizationKind[type]} · ${roleName[context.role]} · ${status === 'SUSPENDED' ? 'Suspended' : verification[verificationStatus]}`,
      choice: { type: 'ORGANIZATION', organizationId: id } satisfies Choice,
    };
  }
  const verified = context.capabilities.some((capability) => capability.effectivelyVerified);
  return {
    key: 'professional',
    href: '/app?as=professional',
    icon: Wrench,
    name: 'Service engineer or technician',
    facts: context.profileStatus === 'SUSPENDED' ? 'Suspended' : verified ? 'Verified' : 'Not verified yet',
    choice: { type: 'PROFESSIONAL' } satisfies Choice,
  };
}

const personal = {
  key: 'account',
  href: '/app',
  icon: UserIcon,
  name: 'Personal account',
  facts: 'Your own details and security',
  choice: { type: 'ACCOUNT' } satisfies Choice,
};

/**
 * Where the person is working: each organization, their engineer profile, or just their account. The address holds the
 * choice and the API remembers it (design §2, C12). It grants nothing: the API checks every request again.
 */
export function ContextSwitcher() {
  const contexts = useContexts();
  const address = useSearchParams();
  // Only a memory for the next visit, so a failure is not worth a message.
  const remember = useMutation({ mutationFn: (body: Choice) => call(api.POST('/api/v1/me/active-context', { body })) });

  if (!contexts.data) {
    return (
      <Panel title="Where you work">
        <ListState error={contexts.error} onRetry={contexts.refetch} />
      </Panel>
    );
  }
  const options = [...contexts.data.map(describe), personal];
  const wanted = address.get('org') ?? (address.get('as') === 'professional' ? 'professional' : 'account');
  const selected = options.find((option) => option.key === wanted) ?? personal;

  return (
    <Panel title="Where you work" lead={options.length > 1 ? 'Choose what you are working on.' : undefined}>
      <ul className="divide-y divide-divider">
        {options.map(({ key, href, icon: OptionIcon, name, facts, choice }) => {
          const current = key === selected.key;
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={current ? 'true' : undefined}
                onClick={() => remember.mutate(choice)}
                className={clsx(
                  'flex min-h-16 items-center gap-4 border-l-4 px-5 py-4 transition-colors duration-(--duration-fast) sm:px-6',
                  current ? 'border-l-primary bg-primary-soft/50' : 'border-l-transparent hover:bg-surface-alt',
                )}
              >
                <OptionIcon aria-hidden="true" size={26} className="shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-semibold">{name}</span>
                  <span className="block text-sm text-muted">{facts}</span>
                </span>
                {current ? <span className="shrink-0 text-sm font-semibold text-primary">Selected</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {contexts.data.length === 0 ? (
        <p className="border-t border-divider px-5 py-4 text-sm text-muted sm:px-6">
          You do not belong to a hospital or centre, and have no engineer profile. When a hospital invites you, the
          invitation appears on this page.
        </p>
      ) : null}
    </Panel>
  );
}
