import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { WorkContext } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { api } from '@/lib/session/session';

type Data<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': { data: infer D } } } } };
}
  ? D
  : never;

/** The person's place in one organization. Its permissions only decide what we offer; the API checks every request. */
export type Membership = Extract<WorkContext, { type: 'ORGANIZATION' }>;
export type Organization = Data<'/api/v1/organizations/{orgId}'>;
export type Member = Data<'/api/v1/organizations/{orgId}/members'>[number];
export type SentInvitation = Data<'/api/v1/organizations/{orgId}/invitations'>[number];
export type Verification = Data<'/api/v1/organizations/{orgId}/verification-records'>;
export type Role = Member['role'];

const key = (orgId: string, ...part: string[]) => ['organization', orgId, ...part];
const at = (orgId: string) => ({ params: { path: { orgId } } });

export function useOrganization(orgId: string) {
  return useQuery({
    queryKey: key(orgId, 'details'),
    queryFn: () => call(api.GET('/api/v1/organizations/{orgId}', at(orgId))).then((answer) => answer.data),
  });
}

export function useMembers(orgId: string) {
  return useQuery({
    queryKey: key(orgId, 'members'),
    queryFn: () => call(api.GET('/api/v1/organizations/{orgId}/members', at(orgId))).then((answer) => answer.data),
  });
}

export function useSentInvitations(orgId: string) {
  return useQuery({
    queryKey: key(orgId, 'invitations'),
    queryFn: () => call(api.GET('/api/v1/organizations/{orgId}/invitations', at(orgId))).then((answer) => answer.data),
  });
}

export function useVerification(orgId: string) {
  return useQuery({
    queryKey: key(orgId, 'verification'),
    queryFn: () =>
      call(api.GET('/api/v1/organizations/{orgId}/verification-records', at(orgId))).then((answer) => answer.data),
  });
}

/** The cities the API works in. */
export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: () => call(api.GET('/api/v1/catalog/cities')).then((answer) => answer.data),
    staleTime: 10 * 60_000,
  });
}

/** Puts what a change returned on the screen, and asks again for what else it changed. */
export function useShowChanges(orgId: string) {
  const client = useQueryClient();
  return {
    organization(organization: Organization) {
      client.setQueryData(key(orgId, 'details'), organization);
      void client.invalidateQueries({ queryKey: ['contexts'] });
      // A new name or address of a verified organization opens a new check.
      void client.invalidateQueries({ queryKey: key(orgId, 'verification') });
    },
    team: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: key(orgId, 'members') }),
        client.invalidateQueries({ queryKey: key(orgId, 'invitations') }),
      ]),
    verification() {
      void client.invalidateQueries({ queryKey: ['contexts'] });
      return client.invalidateQueries({ queryKey: key(orgId) });
    },
  };
}
