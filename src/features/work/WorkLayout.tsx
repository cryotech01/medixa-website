'use client';

import type { ReactNode } from 'react';

import { ListState } from '@/components/app/ListState';
import { Tabs } from '@/components/app/Tabs';
import { useContexts } from '@/features/account/useContexts';
import { ProfessionalLayout } from '@/features/professional/ProfessionalLayout';
import { ProfessionalOffer } from '@/features/professional/ProfessionalOffer';
import type { Profile } from '@/features/professional/queries';

import { WORK_QUERY } from './queries';

export interface Worker {
  profile: Profile;
  /** What we offer. The API checks every request again. */
  may: (permission: string) => boolean;
}

const tabs = [
  { href: '/app/work', label: 'Find work' },
  { href: '/app/work/responses', label: 'Responses' },
  { href: '/app/work/assignments', label: 'Assignments' },
];

/** The frame of the engineer's work pages. The three lists have tabs; a page about one job leads back to its list. */
export function WorkLayout({
  title,
  lead,
  hasTabs = false,
  children,
}: {
  title: string;
  lead: string;
  hasTabs?: boolean;
  children: (worker: Worker) => ReactNode;
}) {
  return (
    <ProfessionalLayout title={title} lead={lead}>
      {(profile) =>
        profile ? (
          <>
            {hasTabs ? <Tabs label="Your work" tabs={tabs} query={WORK_QUERY} /> : null}
            <WithPermissions profile={profile}>{children}</WithPermissions>
          </>
        ) : (
          <ProfessionalOffer />
        )
      }
    </ProfessionalLayout>
  );
}

function WithPermissions({ profile, children }: { profile: Profile; children: (worker: Worker) => ReactNode }) {
  const contexts = useContexts();
  const context = contexts.data?.find((item) => item.type === 'PROFESSIONAL');
  if (!context) return <ListState error={contexts.error} onRetry={contexts.refetch} />;
  const permissions: readonly string[] = context.permissions;
  return children({ profile, may: (permission) => permissions.includes(permission) });
}
