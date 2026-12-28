'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/TextArea';

const REASON_MIN_LENGTH = 5;

/** The API asks for a reason, or takes one, and keeps it. */
export function ReasonForm({
  explanation,
  label,
  pending,
  isOptional = false,
  onSend,
}: {
  explanation: string;
  label: string;
  pending: boolean;
  /** Then an empty text is sent when nothing was written. */
  isOptional?: boolean;
  onSend: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string>();
  return (
    <form
      method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const text = reason.trim();
        if (text.length < REASON_MIN_LENGTH && !(isOptional && !text)) return setProblem('Write a short reason');
        setProblem(undefined);
        onSend(text);
      }}
    >
      <p>{explanation}</p>
      <TextArea
        label={isOptional ? 'Reason (optional)' : 'Reason'}
        hint="Kept for our records."
        rows={2}
        maxLength={500}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={problem}
      />
      <Button type="submit" variant="danger" pending={pending} pendingLabel="One moment…">
        {label}
      </Button>
    </form>
  );
}
