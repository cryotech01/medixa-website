'use client';

import { Buildings, CheckCircle, Circle, Handshake, Heartbeat, UsersThree } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { LinkCard } from '@/components/app/LinkCard';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';
import type { Membership } from '@/features/account/useContexts';
import { useRegister } from '@/features/equipment/queries';
import { jobsPath, ownerQuery, useJobs } from '@/features/jobs/queries';

import { OrganizationStatus } from './OrganizationStatus';
import { useMembers, useSentInvitations } from './queries';

/** The first page of an organization's workspace: what is left to set up (admins), and its parts. */
export function OrganizationOverview() {
  return (
    <OrganizationLayout>
      {(membership) => <Overview key={membership.organization.id} membership={membership} />}
    </OrganizationLayout>
  );
}

function Overview({ membership }: { membership: Membership }) {
  const { id: orgId, verificationStatus } = membership.organization;
  const may = (permission: Membership['permissions'][number]) => membership.permissions.includes(permission);
  const openJobs = useJobs(orgId, { status: 'OPEN' }, may('jobs.view')).data?.pages[0];
  const members = useMembers(orgId).data;
  const invitations = useSentInvitations(orgId, may('org.members.manage')).data;
  const register = useRegister(orgId, 'ACTIVE', '', may('equipment.view')).data?.pages[0];

  // Only what the person may do, and only once the answer is known.
  const steps = [
    may('org.verification.submit') && {
      isDone: verificationStatus !== 'UNVERIFIED' && verificationStatus !== 'REJECTED',
      title: 'Ask to be verified',
      text: 'Our team checks that the organization is real.',
      href: `/app/organization/verification?org=${orgId}`,
    },
    may('equipment.manage') &&
      register && {
        isDone: register.data.length > 0,
        title: 'Add your first machine',
        text: 'Its photos and service history are kept together.',
        href: `/app/equipment/new?org=${orgId}`,
      },
    may('org.members.manage') &&
      members &&
      invitations && {
        isDone: members.length > 1 || invitations.length > 0,
        title: 'Invite a colleague',
        text: 'As an admin or a staff member.',
        href: `/app/organization/team?org=${orgId}`,
      },
  ].filter((step) => typeof step === 'object');
  const done = steps.filter((step) => step.isDone).length;

  return (
    <>
      {may('jobs.create') ? (
        <Link href={`/app/jobs/new?${ownerQuery(orgId)}`} className={buttonClass()}>
          Post a job
        </Link>
      ) : null}
      {done < steps.length ? (
        <Panel title="Set up your organization" lead={`${done} of ${steps.length} done`}>
          <ol className="divide-y divide-divider">
            {steps.map(({ isDone, title, text, href }) => (
              <li key={title} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                {isDone ? (
                  <CheckCircle aria-hidden="true" size={26} weight="fill" className="shrink-0 text-success" />
                ) : (
                  <Circle aria-hidden="true" size={26} className="shrink-0 text-muted" />
                )}
                <div className="min-w-0 flex-1">
                  {isDone ? (
                    <p className="font-semibold text-muted">
                      {title}
                      <span className="sr-only"> (done)</span>
                    </p>
                  ) : (
                    <>
                      <Link href={href} className="text-link inline-flex min-h-11 items-center">
                        {title}
                      </Link>
                      <p className="text-sm text-muted">{text}</p>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkCard
          href={jobsPath(orgId)}
          icon={Handshake}
          title="Jobs"
          text="Faults you posted, the responses, and who you chose."
        >
          {openJobs ? counted(openJobs.data.length, 'open job', openJobs.meta.nextCursor !== null) : null}
        </LinkCard>
        <LinkCard
          href={`/app/equipment?org=${orgId}`}
          icon={Heartbeat}
          title="Equipment"
          text="The machines, their photos and service history."
        >
          {register ? counted(register.data.length, 'machine', register.meta.nextCursor !== null) : null}
        </LinkCard>
        <LinkCard
          href={`/app/organization/team?org=${orgId}`}
          icon={UsersThree}
          title="Team"
          text={may('org.members.manage') ? 'Members, roles and invitations.' : 'Who works here.'}
        >
          {members ? counted(members.length, 'member') : null}
          {invitations?.length ? `, ${counted(invitations.length, 'invitation')} waiting` : null}
        </LinkCard>
        <LinkCard
          href={`/app/organization?org=${orgId}`}
          icon={Buildings}
          title="Organization"
          text="Name, address, logo and verification."
        >
          <OrganizationStatus status={verificationStatus} />
        </LinkCard>
      </div>
    </>
  );
}

const counted = (count: number, word: string, isMore = false) =>
  `${count}${isMore ? ' or more' : ''} ${word}${count === 1 ? '' : 's'}`;
