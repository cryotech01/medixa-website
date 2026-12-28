'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { ListState } from '@/components/app/ListState';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { useContexts } from '@/features/account/useContexts';
import { ProfessionalLayout } from '@/features/professional/ProfessionalLayout';
import { ProfessionalOffer } from '@/features/professional/ProfessionalOffer';
import { useSession } from '@/lib/session/useSession';

import type { JobRow, Owner } from './queries';

/** Who asks for the work, and what we offer them. The API checks every request again. */
export interface Requester {
  owner: Owner;
  /** An organization is verified before its first introduction; an engineer already is. */
  needsVerification: boolean;
  mayPost: boolean;
  /** Edit, photos, messages, choosing. */
  mayManage: (job: JobRow) => boolean;
  /** Cancel, or take a choice back: possible even with a suspended profile. */
  mayEnd: (job: JobRow) => boolean;
}

interface Heading {
  title: string;
  lead: string;
}

/** The frame of the job pages: for an organization (`?org=`), or for an engineer's own requests (`?as=professional`). */
export function JobsLayout({
  forOrganization,
  forEngineer,
  children,
}: {
  forOrganization: Heading;
  forEngineer: Heading;
  children: (requester: Requester) => ReactNode;
}) {
  const isEngineer = useSearchParams().get('as') === 'professional';
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.user.id : undefined;
  if (isEngineer) {
    return (
      <ProfessionalLayout {...forEngineer}>
        {(profile) => (profile ? <EngineerJobs>{children}</EngineerJobs> : <ProfessionalOffer />)}
      </ProfessionalLayout>
    );
  }
  return (
    <OrganizationLayout {...forOrganization}>
      {({ organization, permissions }) => {
        const mayManage = (job: JobRow) =>
          permissions.includes('jobs.manage.any') ||
          (permissions.includes('jobs.manage.own') && job.postedBy === userId);
        return children({
          owner: organization.id,
          needsVerification: organization.verificationStatus !== 'VERIFIED',
          mayPost: permissions.includes('jobs.create'),
          mayManage,
          mayEnd: mayManage,
        });
      }}
    </OrganizationLayout>
  );
}

function EngineerJobs({ children }: { children: (requester: Requester) => ReactNode }) {
  const contexts = useContexts();
  const context = contexts.data?.find((item) => item.type === 'PROFESSIONAL');
  if (!context) return <ListState error={contexts.error} onRetry={contexts.refetch} />;
  return children({
    owner: null,
    needsVerification: false,
    mayPost: context.permissions.includes('pro.requests.create'),
    mayManage: () => context.permissions.includes('pro.profile.manage'),
    mayEnd: () => context.permissions.includes('pro.profile.view'),
  });
}
