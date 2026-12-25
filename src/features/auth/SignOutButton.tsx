'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { signOut } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

/** Signs this device out; AppGate then opens the sign-in page. */
export function SignOutButton() {
  const session = useSession();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  if (session.status !== 'signedIn') return null;

  const leave = async () => {
    setPending(true);
    setFailed(false);
    try {
      await signOut();
    } catch {
      setFailed(true);
      setPending(false);
    }
  };

  return (
    <div className="relative">
      <Button variant="secondary" onClick={() => void leave()} pending={pending} pendingLabel="Signing out…">
        Sign out
      </Button>
      {failed ? (
        <div className="absolute right-0 top-full z-10 mt-2 w-72 max-w-[calc(100vw-2.5rem)] shadow-lg">
          <Notice kind="error">You are still signed in: we could not reach DOTMEDIXA. Please try again.</Notice>
        </div>
      ) : null}
    </div>
  );
}
