'use client';

import { useSession } from '@/lib/session/useSession';

/** Who is signed in, in the app header. Phones leave it out: the page greets the person by name. */
export function UserBadge() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { fullName } = session.user;
  const words = fullName.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : undefined].map((word) => word?.[0] ?? '').join('');
  return (
    <div className="hidden min-w-0 items-center gap-3 sm:flex">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold uppercase text-primary"
      >
        {initials}
      </span>
      <span className="max-w-52 truncate font-semibold">{fullName}</span>
    </div>
  );
}
