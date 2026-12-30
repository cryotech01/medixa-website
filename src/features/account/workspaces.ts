import type { Icon } from '@phosphor-icons/react';
import {
  Briefcase,
  Buildings,
  ClipboardText,
  Handshake,
  Heartbeat,
  House,
  SealCheck,
  ShieldCheck,
  SquaresFour,
  UserCircle,
  UsersThree,
  Wrench,
} from '@phosphor-icons/react/dist/ssr';
import { usePathname, useSearchParams } from 'next/navigation';

import { organizationKind, roleName, useContexts, type WorkContext } from './useContexts';

const verification = {
  UNVERIFIED: 'Not verified yet',
  PENDING: 'Verification in progress',
  ESCALATED: 'Verification in progress',
  VERIFIED: 'Verified',
  REJECTED: 'Verification not accepted',
} as const;

export interface NavigationItem {
  /** Without the query of the workspace. */
  path: string;
  /** The path alone already says which workspace it is in. */
  hasOwnPath?: boolean;
  label: string;
  icon: Icon;
}

/** One place to work in, with a menu of its own: the personal account, the engineer profile, or an organization. */
export interface Workspace {
  key: string;
  name: string;
  kind: string;
  state: string;
  icon: Icon;
  /** Keeps the workspace in the address (design §2, C12). */
  query: string;
  navigation: readonly NavigationItem[];
  /** What the API remembers for the next visit. */
  choice: { type: 'ACCOUNT' } | { type: 'PROFESSIONAL' } | { type: 'ORGANIZATION'; organizationId: string };
}

const personal: Workspace = {
  key: 'account',
  name: 'Personal account',
  kind: 'Your own details',
  state: '',
  icon: UserCircle,
  query: '',
  navigation: [
    { path: '/app', label: 'Home', icon: House },
    { path: '/app/account', label: 'Account', icon: UserCircle },
    { path: '/app/security', label: 'Security', icon: ShieldCheck },
  ],
  choice: { type: 'ACCOUNT' },
};

function workspaceOf(context: WorkContext): Workspace {
  if (context.type === 'ORGANIZATION') {
    const { id, name, type, status, verificationStatus } = context.organization;
    return {
      key: id,
      name,
      kind: `${organizationKind[type]} · ${roleName[context.role]}`,
      state: status === 'SUSPENDED' ? 'Suspended' : verification[verificationStatus],
      icon: Buildings,
      query: `?org=${id}`,
      navigation: [
        { path: '/app', label: 'Overview', icon: SquaresFour },
        { path: '/app/jobs', label: 'Jobs', icon: Handshake },
        { path: '/app/equipment', label: 'Equipment', icon: Heartbeat },
        { path: '/app/organization/team', label: 'Team', icon: UsersThree },
        { path: '/app/organization', label: 'Organization', icon: Buildings },
      ],
      choice: { type: 'ORGANIZATION', organizationId: id },
    };
  }
  const isVerified = context.capabilities.some((capability) => capability.effectivelyVerified);
  return {
    key: 'professional',
    name: 'Service engineer or technician',
    kind: 'Your professional work',
    state: context.profileStatus === 'SUSPENDED' ? 'Suspended' : isVerified ? 'Verified' : 'Not verified yet',
    icon: Wrench,
    query: '?as=professional',
    navigation: [
      { path: '/app', label: 'Overview', icon: SquaresFour },
      { path: '/app/work', label: 'Work', icon: Briefcase },
      { path: '/app/jobs', label: 'Requests', icon: Handshake },
      { path: '/app/professional', label: 'Profile', icon: ClipboardText, hasOwnPath: true },
      { path: '/app/professional/verification', label: 'Verification', icon: SealCheck, hasOwnPath: true },
    ],
    choice: { type: 'PROFESSIONAL' },
  };
}

/**
 * The workspaces of the person, and the one the address is in. It grants nothing: it only decides which menu is shown,
 * and the API checks every request again.
 */
export function useWorkspaces(enabled = true) {
  const contexts = useContexts(enabled);
  const address = useSearchParams();
  const pathname = usePathname();
  const work = contexts.data?.map(workspaceOf) ?? [];
  const isProfessional = address.get('as') === 'professional' || pathname.startsWith('/app/professional');
  const wanted = address.get('org') ?? (isProfessional ? 'professional' : personal.key);
  return { contexts, work, all: [personal, ...work], current: work.find(({ key }) => key === wanted) ?? personal };
}

/** The menu item a page belongs to: the closest one, so that "Add a machine" is part of Equipment. */
export function currentItem(navigation: readonly NavigationItem[], pathname: string): NavigationItem | undefined {
  return navigation
    .filter(({ path }) => pathname === path || (path !== '/app' && pathname.startsWith(`${path}/`)))
    .sort((a, b) => b.path.length - a.path.length)[0];
}
