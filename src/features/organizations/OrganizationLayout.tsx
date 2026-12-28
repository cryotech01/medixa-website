'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { ListState } from '@/components/app/ListState';
import { PageBand } from '@/components/app/PageBand';
import { Tabs } from '@/components/app/Tabs';
import { Notice } from '@/components/ui/Notice';
import { useContexts } from '@/features/account/useContexts';

import type { Membership } from './queries';

/** The frame of an organization's pages. The organization comes from the address (`?org=`; design §2, C12). */
export function OrganizationLayout({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: (membership: Membership) => ReactNode;
}) {
  const orgId = useSearchParams().get('org');
  const contexts = useContexts();
  const membership = contexts.data?.find(
    (context): context is Membership => context.type === 'ORGANIZATION' && context.organization.id === orgId,
  );
  // An organization that was just created or joined is missing from the kept list until the new answer is here.
  const isLoading = !membership && (contexts.data === undefined || contexts.isFetching);

  let body: ReactNode;
  if (isLoading) {
    body = (
      <div className="rounded-lg border border-divider">
        <ListState error={contexts.isFetching ? null : contexts.error} onRetry={contexts.refetch} />
      </div>
    );
  } else if (!membership) {
    body = (
      <Notice kind="info">
        <p>You do not work in this organization, or it does not exist.</p>
        <Link href="/app" className="text-link mt-1 inline-flex min-h-11 items-center">
          Choose where you work
        </Link>
      </Notice>
    );
  } else {
    const tabs = [
      { href: '/app/organization', label: 'Details' },
      { href: '/app/organization/team', label: 'Team' },
      ...(membership.permissions.includes('org.verification.submit')
        ? [{ href: '/app/organization/verification', label: 'Verification' }]
        : []),
    ];
    body = (
      <>
        <Tabs label="Organization" tabs={tabs} query={`?org=${membership.organization.id}`} />
        {membership.organization.status === 'SUSPENDED' ? (
          <Notice kind="info">
            <p className="font-semibold">This organization is suspended.</p>
            <p>You can still see it, but not change it. Write to support@dotmedixa.com for help.</p>
          </Notice>
        ) : null}
        {children(membership)}
      </>
    );
  }
  return (
    <>
      <PageBand eyebrow={membership?.organization.name ?? 'Organization'} title={title} lead={lead} />
      <div className="container-page space-y-6 py-8 sm:py-12">{body}</div>
    </>
  );
}
