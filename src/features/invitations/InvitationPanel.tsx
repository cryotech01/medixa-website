'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Panel } from '@/components/app/Panel';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { errorMessage } from '@/lib/api/errors';
import { useSession } from '@/lib/session/useSession';

import { declineInvitation, invitationFacts, listInvitations } from './invitation';

/**
 * Invitations waiting for an answer, on the home page. Hidden while there are none. They are accepted with the emailed
 * link, because that link is the proof that the address is theirs.
 */
export function InvitationPanel() {
  const session = useSession();
  const client = useQueryClient();
  const { data: invitations } = useQuery({
    queryKey: ['invitations'],
    queryFn: listInvitations,
    // The API shows invitations only to a confirmed address.
    enabled: session.status === 'signedIn' && session.user.emailVerified,
  });
  const decline = useMutation({
    mutationFn: declineInvitation,
    onSettled: () => client.invalidateQueries({ queryKey: ['invitations'] }),
  });
  if (!invitations?.length) return null;

  return (
    <Panel title="You are invited" lead="To accept, open the link in the invitation email.">
      {decline.error ? (
        <div className="px-5 pt-4 sm:px-6">
          <Notice kind="error">{errorMessage(decline.error)}</Notice>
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
            <ConfirmButton
              question={`Decline the invitation of ${invitation.organization.name}?`}
              confirmLabel="Decline it"
              pending={decline.isPending && decline.variables === invitation.id}
              pendingLabel="Declining…"
              onConfirm={() => decline.mutate(invitation.id)}
            >
              Decline
            </ConfirmButton>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
