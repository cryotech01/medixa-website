import { cityName, organizationKind, roleName } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import type { paths } from '@/lib/api/schema';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

export type Invitation =
  paths['/api/v1/me/invitations']['get']['responses'][200]['content']['application/json']['data'][number];

export const listInvitations = () => call(api.GET('/api/v1/me/invitations')).then((answer) => answer.data);

export const declineInvitation = (invitationId: string) =>
  call(api.POST('/api/v1/me/invitations/{invitationId}/decline', { params: { path: { invitationId } } }));

/** The confirmed address of the account is the proof; the token of the emailed link is sent along when there is one. */
export const acceptInvitation = (invitationId: string, token?: string) =>
  call(
    api.POST('/api/v1/me/invitations/{invitationId}/accept', {
      params: { path: { invitationId } },
      body: token ? { token } : {},
    }),
  ).then((answer) => answer.data);

/** Why joining was refused. The general sentence would not name the reasons. */
export const joinProblem = (error: unknown) =>
  error instanceof ApiError && error.code === 'INVALID_STATE_TRANSITION'
    ? 'You cannot join now: the organization is suspended or full, or you already belong to 10 organizations.'
    : errorMessage(error);

/** The facts of an invitation, in words. */
export function invitationFacts({ organization, role, designation, invitedBy, expiresAt }: Invitation) {
  return [
    ['Organization', `${organization.name} (${organizationKind[organization.type]}, ${cityName[organization.city]})`],
    ['Your role', designation ? `${roleName[role]}, ${designation}` : roleName[role]],
    ['Invited by', invitedBy.fullName],
    ['Valid until', formatDate(expiresAt)],
  ] as const;
}
