'use client';

import { useMutation } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/TextArea';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format/dates';

import { jobCalls, useMessages, useShowJob, type Owner } from './queries';

const MAX_LENGTH = 1000;

/** The written questions and answers before the choice (BR-38). Only the requester and this engineer see them. */
export function Messages({
  owner,
  jobId,
  responseId,
  mayWrite,
}: {
  owner: Owner;
  jobId: string;
  responseId: string;
  mayWrite: boolean;
}) {
  const thread = useMessages(owner, jobId, responseId);
  const show = useShowJob(owner);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string>();
  const send = useMutation({
    mutationFn: (message: string) => jobCalls(owner).write(jobId, responseId, message),
    onSuccess: ({ data }) => {
      setText('');
      show.messages(jobId, responseId, data);
    },
  });
  return (
    <Panel
      title="Questions and answers"
      lead={`In writing, before you choose. Only ${owner ? 'your organization' : 'you'} and this engineer see them.`}
    >
      {!thread.data ? (
        <ListState error={thread.error} onRetry={thread.refetch} />
      ) : (
        <>
          {thread.data.messages.length === 0 ? (
            <p className="px-5 py-5 text-muted sm:px-6">
              {thread.data.open ? 'Nothing asked yet. For example: is a spare part included?' : 'Nothing was asked.'}
            </p>
          ) : (
            <ol className="space-y-4 px-5 py-5 sm:px-6">
              {thread.data.messages.map(({ id, authorSide, mine, body, createdAt }) => (
                <li
                  key={id}
                  className={clsx(
                    'max-w-[85%] rounded-md border border-divider p-4',
                    authorSide === 'REQUESTER' ? 'ml-auto bg-primary-soft' : 'bg-surface',
                  )}
                >
                  <p className="text-sm font-semibold">
                    {mine ? 'You' : authorSide === 'REQUESTER' ? 'A colleague' : 'The engineer'}
                  </p>
                  <p className="mt-1 whitespace-pre-line break-words">{body}</p>
                  <p className="mt-2 text-sm text-muted">
                    <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
                  </p>
                </li>
              ))}
            </ol>
          )}
          {!thread.data.open ? (
            <p className="border-t border-divider px-5 py-4 text-muted sm:px-6">These messages are closed.</p>
          ) : mayWrite ? (
            <form
              method="post"
              className="space-y-4 border-t border-divider px-5 py-5 sm:px-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (send.isPending) return;
                const message = text.trim();
                setProblem(message ? undefined : 'Write your question first');
                send.reset();
                if (message) send.mutate(message);
              }}
            >
              <TextArea
                label="Your message"
                hint="Without phone numbers, email addresses or links."
                rows={3}
                maxLength={MAX_LENGTH}
                value={text}
                onChange={(event) => setText(event.target.value)}
                error={problem ?? (send.error ? errorMessage(send.error) : undefined)}
              />
              <Button type="submit" pending={send.isPending} pendingLabel="Sending…">
                Send
              </Button>
            </form>
          ) : (
            <p className="border-t border-divider px-5 py-4 text-muted sm:px-6">
              Only the person who posted the job, or an admin, can write here.
            </p>
          )}
        </>
      )}
    </Panel>
  );
}
