'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { TextArea } from '@/components/ui/TextArea';
import { ApiError } from '@/lib/api/errors';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import { Panel } from './Panel';

const scores = [
  { value: '5', label: '5, excellent' },
  { value: '4', label: '4, good' },
  { value: '3', label: '3, fair' },
  { value: '2', label: '2, not good' },
  { value: '1', label: '1, poor' },
];
const schema = z.object({
  score: z.enum(['5', '4', '3', '2', '1'], { error: 'Choose a number' }),
  comment: z.string().trim().max(1000, 'Use at most 1000 characters'),
});
type Values = z.output<typeof schema>;

export interface Feedback {
  score: number;
  comment?: string;
}

/**
 * Private feedback after a job, for our team only (BR-73). The API never sends it back, nor says that it was given: a
 * second one is refused, which is then shown as given.
 */
export function FeedbackPanel({
  question,
  lead,
  onSend,
}: {
  question: string;
  lead: string;
  onSend: (feedback: Feedback) => Promise<unknown>;
}) {
  const [given, setGiven] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { comment: '' },
  });
  const { errors, isSubmitting } = formState;
  // The form is gone, so the focus moves to the message.
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (given) message.current?.focus();
  }, [given]);

  const submit = handleSubmit(async ({ score, comment }) => {
    setProblem(undefined);
    try {
      await onSend({ score: Number(score), ...(comment ? { comment } : {}) });
      setGiven('Thank you. Only our team reads your feedback.');
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CONFLICT') {
        setGiven('Feedback for this job was already given. It cannot be changed.');
      } else {
        setProblem(showApiErrors(error, setError, { score: 'score', comment: 'comment' }));
      }
    }
  });

  return (
    <Panel title="Your feedback" lead={lead}>
      {given ? (
        <div ref={message} tabIndex={-1} className="p-5 outline-none sm:p-6">
          <Notice kind="success">{given}</Notice>
        </div>
      ) : (
        <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-6 p-5 sm:p-6">
          <RadioGroup legend={question} options={scores} error={errors.score?.message} {...register('score')} />
          <TextArea
            label="Comment (optional)"
            hint="No phone numbers, email addresses or links."
            rows={3}
            maxLength={1000}
            error={errors.comment?.message}
            {...register('comment')}
          />
          {problem ? <Notice kind="error">{problem}</Notice> : null}
          <Button type="submit" pending={isSubmitting} pendingLabel="Sending…">
            Send your feedback
          </Button>
        </form>
      )}
    </Panel>
  );
}
