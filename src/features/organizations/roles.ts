import { roleName } from '@/features/account/useContexts';

import type { Role } from './queries';

/** The roles to choose from, with what each may do (identity doc §6.2). */
export const roleOptions: { value: Role; label: string; hint: string }[] = [
  { value: 'ORG_STAFF', label: roleName.ORG_STAFF, hint: 'Works with machines and jobs.' },
  { value: 'ORG_ADMIN', label: roleName.ORG_ADMIN, hint: 'Also manages the organization and its team.' },
];
