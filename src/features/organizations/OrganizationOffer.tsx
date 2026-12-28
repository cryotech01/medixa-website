'use client';

import Link from 'next/link';

import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';
import { useContexts } from '@/features/account/useContexts';

/** On the personal home page: the offer to add a hospital or centre. */
export function OrganizationOffer() {
  const { data: contexts } = useContexts();
  if (!contexts) return null;
  return (
    <Panel title="Do you work at a hospital or diagnostic centre?">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>
          {contexts.some(({ type }) => type === 'ORGANIZATION')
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
