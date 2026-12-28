import { useQuery } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { api } from '@/lib/session/session';

type AnyContext = paths['/api/v1/me/contexts']['get']['responses'][200]['content']['application/json']['data'][number];
/** Where a person can work on the website. Team contexts belong to the admin app. */
export type WorkContext = Exclude<AnyContext, { type: 'STAFF' }>;

/** The person's place in one organization. Its permissions only decide what we offer; the API checks every request. */
export type Membership = Extract<WorkContext, { type: 'ORGANIZATION' }>;

export function useContexts(enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['contexts'],
    queryFn: () => call(api.GET('/api/v1/me/contexts')).then((answer) => answer.data),
    select: (contexts) => contexts.filter((context): context is WorkContext => context.type !== 'STAFF'),
  });
}

export const roleName = { ORG_ADMIN: 'Admin', ORG_STAFF: 'Staff member' } as const;
export const organizationKind = { HOSPITAL: 'Hospital', DIAGNOSTIC_CENTRE: 'Diagnostic centre' } as const;
export const cityName = { PUNE: 'Pune', MUMBAI: 'Mumbai' } as const;
