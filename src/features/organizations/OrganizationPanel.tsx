'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';
import { useContexts, type Membership } from '@/features/account/useContexts';

import { OrganizationStatus } from './OrganizationStatus';

/** On the home page: the chosen organization (`?org=`), or, under the personal account, the offer to add one. */
export function OrganizationPanel() {
  const address = useSearchParams();
  const { data: contexts } = useContexts();
  if (!contexts) return null;
  const organizations = contexts.filter((context): context is Membership => context.type === 'ORGANIZATION');
  const chosen = organizations.find(({ organization }) => organization.id === address.get('org'));

  if (chosen) {
    const { id, name, status, verificationStatus } = chosen.organization;
    return (
      <Panel title={name}>
        <div className="space-y-4 px-5 py-5 sm:px-6">
          {status === 'SUSPENDED' ? (
            <p>This organization is suspended. Write to support@dotmedixa.com for help.</p>
          ) : (
            <OrganizationStatus status={verificationStatus} />
          )}
          <div className="flex flex-wrap gap-3">
            <Link href={`/app/organization?org=${id}`} className={buttonClass()}>
              Open the organization
            </Link>
            <Link href={`/app/organization/team?org=${id}`} className={buttonClass('secondary')}>
              Team
            </Link>
            <Link href={`/app/equipment?org=${id}`} className={buttonClass('secondary')}>
              Equipment
            </Link>
          </div>
        </div>
      </Panel>
    );
  }
  if (address.has('org') || address.get('as') === 'professional') return null;
  return (
    <Panel title="Do you work at a hospital or diagnostic centre?">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>
          {organizations.length > 0
            ? 'You can add another hospital or centre.'
            : 'Add it for free and invite your colleagues. If a colleague has already added it, ask them to invite you.'}
        </p>
        <Link href="/app/organization/new" className={buttonClass('secondary')}>
          Add a hospital or centre
        </Link>
      </div>
    </Panel>
  );
}
