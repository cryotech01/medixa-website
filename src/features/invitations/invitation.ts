import { organizationKind, roleName } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

export type Invitation =
  paths['/api/v1/me/invitations']['get']['responses'][200]['content']['application/json']['data'][number];

export const listInvitations = () => call(api.GET('/api/v1/me/invitations')).then((answer) => answer.data);

export const declineInvitation = (invitationId: string) =>
  call(api.POST('/api/v1/me/invitations/{invitationId}/decline', { params: { path: { invitationId } } }));

const cityName = { PUNE: 'Pune', MUMBAI: 'Mumbai' } as const;

/** The facts of an invitation, in words. */
export function invitationFacts({ organization, role, designation, invitedBy, expiresAt }: Invitation) {
  return [
    ['Organization', `${organization.name} (${organizationKind[organization.type]}, ${cityName[organization.city]})`],
    ['Your role', designation ? `${roleName[role]}, ${designation}` : roleName[role]],
    ['Invited by', invitedBy.fullName],
    ['Valid until', formatDate(expiresAt)],
  ] as const;
}
