'use client';

import Link from 'next/link';

import { useSession } from '@/lib/session/useSession';

import { Avatar } from './Avatar';

/** Who is signed in, in the app header. Phones leave it out: the menu leads to the account there. */
export function UserBadge() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  return (
    <Link href="/app/account" className="hidden min-h-11 min-w-0 items-center gap-3 hover:text-primary sm:flex">
      <Avatar user={session.user} size="sm" />
      <span className="max-w-52 truncate font-semibold">{session.user.fullName}</span>
    </Link>
  );
}
