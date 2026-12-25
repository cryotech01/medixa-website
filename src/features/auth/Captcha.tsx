'use client';

import { Turnstile } from '@marsidev/react-turnstile';
import { useEffect, useState } from 'react';

import { Notice } from '@/components/ui/Notice';
import { captcha } from '@/config';

/**
 * The check against automated sign-ups. A token works once, so the parent gives this component a new `key` after every
 * attempt. scripts/csp-policy.ts allows Turnstile only on pages that contain `data-captcha`.
 */
export function Captcha({ onToken }: { onToken: (token: string | undefined) => void }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (captcha?.kind === 'test') onToken(captcha.token);
  }, [onToken]);

  if (!captcha) return <Notice kind="error">This form is not available at the moment. Please try again later.</Notice>;
  if (captcha.kind === 'test') return null;
  return (
    <>
      <Turnstile
        siteKey={captcha.siteKey}
        options={{ theme: 'light', size: 'flexible' }}
        onSuccess={(token) => {
          setFailed(false);
          onToken(token);
        }}
        onExpire={() => onToken(undefined)}
        onError={() => {
          // Turnstile keeps trying by itself, so the message goes away when it succeeds.
          setFailed(true);
          onToken(undefined);
        }}
      />
      {failed ? (
        <Notice kind="error">
          The security check could not load. Check your connection, turn off any ad blocker for this page, and reload
          it.
        </Notice>
      ) : null}
    </>
  );
}
