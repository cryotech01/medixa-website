'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRouter } from 'next/navigation';

import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { useSession } from '@/lib/session/useSession';

import { acceptInvitation, declineInvitation, invitationFacts, joinProblem, listInvitations } from './invitation';

/**
 * Invitations waiting for an answer, on the home page. Hidden while there are none. The API shows them only to the
 * confirmed address they were sent to, so they can be answered here, without the emailed link.
 */
export function InvitationPanel() {
  const session = useSession();
  const client = useQueryClient();
  const router = useRouter();
  const { data: invitations } = useQuery({
    queryKey: ['invitations'],
    queryFn: listInvitations,
    // The API shows invitations only to a confirmed address.
    enabled: session.status === 'signedIn' && session.user.emailVerified,
    refetchInterval: 60_000,
  });
  const accept = useMutation({
    mutationFn: (invitationId: string) => acceptInvitation(invitationId),
    onSuccess: ({ organizationId }) => {
      void client.invalidateQueries({ queryKey: ['contexts'] });
      router.push(`/app?org=${organizationId}`);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ['invitations'] }),
  });
  const decline = useMutation({
    mutationFn: declineInvitation,
    onSettled: () => client.invalidateQueries({ queryKey: ['invitations'] }),
  });
  if (!invitations?.length) return null;
  const problem = accept.error ?? decline.error;

  return (
    <Panel
      title="You are invited"
      lead="Join to work with this hospital or centre. Your account and your other work stay as they are."
    >
      {problem ? (
        <div className="px-5 pt-4 sm:px-6">
          <Notice kind="error">{joinProblem(problem)}</Notice>
        </div>
      ) : null}
      <ul className="divide-y divide-divider">
        {invitations.map((invitation) => (
          <li key={invitation.id} className="space-y-4 px-5 py-5 sm:px-6">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {invitationFacts(invitation).map(([name, value]) => (
                <div key={name}>
                  <dt className="text-sm text-muted">{name}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-start gap-3">
              <Button
                pending={accept.isPending && accept.variables === invitation.id}
                pendingLabel="Joining…"
                onClick={() => {
                  decline.reset();
                  accept.mutate(invitation.id);
                }}
              >
                Accept and join<span className="sr-only"> {invitation.organization.name}</span>
              </Button>
              <ConfirmButton
                question={`Decline the invitation of ${invitation.organization.name}?`}
                confirmLabel="Decline it"
                pending={decline.isPending && decline.variables === invitation.id}
                pendingLabel="Declining…"
                onConfirm={() => {
                  accept.reset();
                  decline.mutate(invitation.id);
                }}
              >
                Decline
              </ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
