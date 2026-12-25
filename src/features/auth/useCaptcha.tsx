'use client';

import { useState } from 'react';

import { Captcha } from './Captcha';

/** The captcha of one form: the element to show, its current token, and `renew` for after an attempt. */
export function useCaptcha({ hidden = false } = {}) {
  const [token, setToken] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  return {
    token,
    renew() {
      setToken(undefined);
      setAttempt((count) => count + 1);
    },
    element: <div data-captcha="">{hidden ? null : <Captcha key={attempt} onToken={setToken} />}</div>,
  };
}
