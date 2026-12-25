'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Notice } from '@/components/ui/Notice';

/** One detail of the account, with a button that opens its form in place. */
export function Editable({
  label,
  value,
  note,
  action = 'Change',
  children,
}: {
  label: string;
  value?: ReactNode;
  note?: ReactNode;
  action?: string;
  /** The form. It calls `close` when it is done, with a message to show. */
  children: (close: (message?: string) => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>();
  const button = useRef<HTMLButtonElement>(null);

  const close = (done?: string) => {
    setOpen(false);
    setMessage(done);
  };

  // The form is gone: the focus goes back to the button that opened it.
  useEffect(() => {
    if (message) button.current?.focus();
  }, [message]);

  return (
    <div className="px-5 py-4 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-sm text-muted">{label}</h3>
          {value ? <p className="mt-0.5 break-words font-medium">{value}</p> : null}
          {note ? <div className="mt-1 text-sm text-muted">{note}</div> : null}
        </div>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setMessage(undefined);
          }}
          className="text-link min-h-11 shrink-0"
        >
          {open ? 'Cancel' : action}
          <span className="sr-only"> {label.toLowerCase()}</span>
        </button>
      </div>
      {message ? (
        <div className="mt-3">
          <Notice kind="success">{message}</Notice>
        </div>
      ) : null}
      {open ? <div className="message-in mt-4 max-w-md">{children(close)}</div> : null}
    </div>
  );
}
