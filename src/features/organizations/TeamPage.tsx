'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import type { Membership } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';

import { InvitationsPanel } from './InvitationsPanel';
import { MemberItem } from './MemberItem';
import { useMembers } from './queries';

export function TeamPage() {
  return (
    <OrganizationLayout title="Team" lead="Who works here, and what they may do.">
      {(membership) => <Team key={membership.organization.id} membership={membership} />}
    </OrganizationLayout>
  );
}

function Team({ membership }: { membership: Membership }) {
  const { id: orgId, name } = membership.organization;
  const mayManage = membership.permissions.includes('org.members.manage');
  return (
    <>
      {mayManage ? (
        <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
          <MembersPanel orgId={orgId} mayManage />
          <InvitationsPanel orgId={orgId} />
        </div>
      ) : (
        <MembersPanel orgId={orgId} mayManage={false} />
      )}
      <LeavePanel orgId={orgId} name={name} />
    </>
  );
}

function MembersPanel({ orgId, mayManage }: { orgId: string; mayManage: boolean }) {
  const members = useMembers(orgId);
  // A new object for every change, so that the same words twice are announced twice.
  const [done, setDone] = useState<{ message: string }>();
  // The form that was used is gone, and maybe the member too: the focus moves to the message.
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  return (
    <Panel
      title="Members"
      lead="Admins manage the organization and its team. Staff members work with its machines and jobs."
    >
      {done ? (
        <div ref={message} tabIndex={-1} className="px-5 pt-5 outline-none sm:px-6">
          <Notice kind="success">{done.message}</Notice>
        </div>
      ) : null}
      {members.data ? (
        <ul className="divide-y divide-divider">
          {members.data.map((member) => (
            <MemberItem
              key={member.id}
              orgId={orgId}
              member={member}
              mayManage={mayManage}
              onDone={(text) => setDone({ message: text })}
            />
          ))}
        </ul>
      ) : (
        <ListState error={members.error} onRetry={members.refetch} />
      )}
    </Panel>
  );
}

function LeavePanel({ orgId, name }: { orgId: string; name: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const leave = useMutation({
    mutationFn: () => call(api.POST('/api/v1/organizations/{orgId}/leave', { params: { path: { orgId } } })),
    onSuccess: () => {
      router.push('/app');
      void client.invalidateQueries({ queryKey: ['contexts'] });
    },
  });
  return (
    <Panel title="Leave this organization">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>You lose access to it. Your account stays, and an admin can invite you again.</p>
        {leave.error ? <Notice kind="error">{errorMessage(leave.error)}</Notice> : null}
        <ConfirmButton
          question={`Leave ${name}?`}
          confirmLabel="Yes, leave"
          pending={leave.isPending}
          pendingLabel="One moment…"
          onConfirm={() => leave.mutate()}
        >
          Leave
        </ConfirmButton>
      </div>
    </Panel>
  );
}
