'use client';

import { PageBand } from '@/components/app/PageBand';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { InvitationPanel } from '@/features/invitations/InvitationPanel';
import { OrganizationPanel } from '@/features/organizations/OrganizationPanel';
import { ProfessionalPanel } from '@/features/professional/ProfessionalPanel';
import { useSession } from '@/lib/session/useSession';

import { AccountStatus } from './AccountStatus';
import { ContextSwitcher } from './ContextSwitcher';

/** Home of the app. It shows only what the API returns. */
export function AccountHome() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { user } = session;
  return (
    <>
      <PageBand eyebrow="Your account" title={`Hello, ${user.fullName}`} />
      <div className="container-page space-y-6 py-8 sm:py-12">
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
        <OrganizationPanel />
        <ProfessionalPanel />
        <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <ContextSwitcher />
          <AccountStatus user={user} />
        </div>
      </div>
    </>
  );
}
