'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { Panel } from '@/components/app/Panel';
import { ReasonForm } from '@/components/app/ReasonForm';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { errorMessage } from '@/lib/api/errors';

/** Cancelling a job, or taking a choice back: explained first, then confirmed with a reason. */
export function EndAction({
  title,
  text,
  explanation,
  label,
  isReasonOptional,
  onSend,
}: {
  title: string;
  text: string;
  explanation: string;
  label: string;
  isReasonOptional: boolean;
  onSend: (reason: string) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const end = useMutation({ mutationFn: onSend });
  return (
    <Panel title={title}>
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>{text}</p>
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Keep it as it is' : title}
        </Button>
        {open ? (
          <div className="message-in max-w-xl space-y-4">
            {end.error ? <Notice kind="error">{errorMessage(end.error)}</Notice> : null}
            <ReasonForm
              explanation={explanation}
              label={label}
              pending={end.isPending}
              isOptional={isReasonOptional}
              onSend={(reason) => end.mutate(reason)}
            />
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
