'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from './Button';

/** For actions that matter: the first press asks, in place, and the second one does it. */
export function ConfirmButton({
  children,
  question,
  confirmLabel,
  confirmVariant = 'danger',
  pending = false,
  pendingLabel,
  onConfirm,
}: {
  children: string;
  question: string;
  confirmLabel: string;
  /** `primary` for a step forward, which takes nothing away. */
  confirmVariant?: 'danger' | 'primary';
  pending?: boolean;
  pendingLabel: string;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const cancelled = useRef(false);
  const ask = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);

  // The focus follows the buttons that replace each other.
  useEffect(() => {
    if (asking) confirm.current?.focus();
    else if (cancelled.current) ask.current?.focus();
  }, [asking]);

  if (!asking) {
    return (
      <Button
        ref={ask}
        variant={confirmVariant === 'primary' ? 'primary' : 'secondary'}
        onClick={() => setAsking(true)}
      >
        {children}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={question} className="message-in space-y-3">
      <p className="font-medium">{question}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          ref={confirm}
          variant={confirmVariant}
          pending={pending}
          pendingLabel={pendingLabel}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            cancelled.current = true;
            setAsking(false);
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
