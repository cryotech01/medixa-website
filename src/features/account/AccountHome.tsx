'use client';

import { useSearchParams } from 'next/navigation';

import { PageBand } from '@/components/app/PageBand';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { InvitationPanel } from '@/features/invitations/InvitationPanel';
import { OrganizationOffer } from '@/features/organizations/OrganizationOffer';
import { OrganizationOverview } from '@/features/organizations/OrganizationOverview';
import { ProfessionalOffer } from '@/features/professional/ProfessionalOffer';
import { ProfessionalOverview } from '@/features/professional/ProfessionalOverview';
import { useSession } from '@/lib/session/useSession';

import { AccountStatus } from './AccountStatus';
import { WorkspaceCards } from './WorkspaceCards';

/** The first page of each workspace. The address says which one (design §2, C12). */
export function AccountHome() {
  const address = useSearchParams();
  if (address.has('org')) return <OrganizationOverview />;
  if (address.get('as') === 'professional') return <ProfessionalOverview />;
  return <PersonalHome />;
}

function PersonalHome() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { user } = session;
  return (
    <>
      <PageBand eyebrow="Personal account" title={`Hello, ${user.fullName}`} />
      <div className="container-page space-y-8 py-8 sm:py-10">
        {user.emailVerified ? null : (
          <Notice kind="info">
            <p>
              Your email address is not confirmed yet. Open the link we sent to{' '}
              <strong className="break-all">{user.email}</strong>.
            </p>
            <DocumentLink href="/verify-email" className="text-link mt-1 inline-flex min-h-11 items-center">
              Send the link again
            </DocumentLink>
          </Notice>
        )}
        <InvitationPanel />
        <WorkspaceCards />
        <div className="grid items-start gap-6 md:grid-cols-2">
          <OrganizationOffer />
          <ProfessionalOffer />
          {/* Beside a single offer, or a row of its own below two. */}
          <div className="md:last:odd:col-span-2">
            <AccountStatus user={user} />
          </div>
        </div>
      </div>
    </>
  );
}
