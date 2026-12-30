'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { EndAction } from '@/components/app/EndAction';
import { FeedbackPanel } from '@/components/app/FeedbackPanel';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { TextArea } from '@/components/ui/TextArea';
import { FEEDBACK_DAYS, formatDate, formatDateTime, isUntil, later } from '@/lib/format/dates';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import { jobCalls, useAssignments, type Owner } from './queries';

const answers = [
  { value: 'YES', label: 'Yes' },
  { value: 'PARTIALLY', label: 'Partly' },
  { value: 'NO', label: 'No' },
];
const schema = z.object({
  resolved: z.enum(['YES', 'PARTIALLY', 'NO'], { error: 'Choose an answer' }),
  notes: z.string().trim().max(1000, 'Use at most 1000 characters'),
});
type Values = z.output<typeof schema>;

/** The requester says how the work ended. That closes the job for good. */
export function CloseJob({ owner, jobId, onDone }: { owner: Owner; jobId: string; onDone: () => Promise<unknown> }) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { notes: '' },
  });
  const { errors, isSubmitting } = formState;
  const submit = handleSubmit(async ({ resolved, notes }) => {
    setProblem(undefined);
    try {
      await jobCalls(owner).close(jobId, { resolved, ...(notes ? { notes } : {}) });
      await onDone();
    } catch (error) {
      setProblem(showApiErrors(error, setError, { resolved: 'resolved', notes: 'notes' }));
    }
  });
  const what = owner ? 'job' : 'request';
  return (
    <Panel
      title={`Close the ${what}`}
      lead="When the work is finished. Without an answer it closes by itself 30 days after the introduction."
    >
      <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-6 p-5 sm:p-6">
        <RadioGroup
          legend="Was the problem resolved?"
          options={answers}
          error={errors.resolved?.message}
          {...register('resolved')}
        />
        <TextArea
          label="Notes (optional)"
          hint={`For ${owner ? 'your organization' : 'you'} and our team. The engineer sees your answer, not the notes. No phone numbers, email addresses or links.`}
          rows={3}
          maxLength={1000}
          error={errors.notes?.message}
          {...register('notes')}
        />
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <div className="space-y-3">
          <p>You cannot open it again afterwards.</p>
          <Button type="submit" pending={isSubmitting} pendingLabel="Closing…">
            Close the {what}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

/** For 48 hours after the introduction, when the work does not go ahead (OD-10). */
export function NotTaken({ owner, jobId, onDone }: { owner: Owner; jobId: string; onDone: () => Promise<unknown> }) {
  const { data, dataUpdatedAt } = useAssignments(owner, jobId);
  const current = data?.find(({ status }) => status === 'CONNECTED');
  if (!current?.notTakenDeadline || !isUntil(current.notTakenDeadline, dataUpdatedAt)) return null;
  return (
    <EndAction
      title="The work does not go ahead"
      text={`If you and the engineer did not agree, say so until ${formatDateTime(current.notTakenDeadline)}.`}
      explanation="The job opens again and you can choose someone else. The engineer is told, without your reason."
      label="Yes, open the job again"
      isReasonOptional
      onSend={async (reason) => {
        await jobCalls(owner).notTaken(jobId, current.id, reason);
        await onDone();
      }}
    />
  );
}

export function JobFeedback({ owner, jobId }: { owner: Owner; jobId: string }) {
  const { data, dataUpdatedAt } = useAssignments(owner, jobId);
  const done = data?.find(({ status }) => status === 'COMPLETED');
  if (!done?.completion) return null;
  const end = later(done.completion.at, FEEDBACK_DAYS);
  if (!isUntil(end, dataUpdatedAt)) return null;
  return (
    <FeedbackPanel
      question="How did the engineer do?"
      lead={`Only our team reads it, never the engineer. You can give it once, until ${formatDate(end)}.`}
      onSend={(feedback) => jobCalls(owner).feedback(jobId, done.id, feedback)}
    />
  );
}
