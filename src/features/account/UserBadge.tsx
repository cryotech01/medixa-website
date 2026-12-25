'use client';

import { useSession } from '@/lib/session/useSession';

import { Avatar } from './Avatar';

/** Who is signed in, in the app header. Phones leave it out: the page greets the person by name. */
export function UserBadge() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  return (
    <div className="hidden min-w-0 items-center gap-3 sm:flex">
      <Avatar user={session.user} size="sm" />
      <span className="max-w-52 truncate font-semibold">{session.user.fullName}</span>
    </div>
  );
}
