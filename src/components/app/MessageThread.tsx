'use client';

import { useMutation } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/TextArea';
import { errorMessage } from '@/lib/api/errors';
import type { paths } from '@/lib/api/schema';
import { formatDateTime } from '@/lib/format/dates';

import { ListState } from './ListState';
import { Panel } from './Panel';

const MAX_LENGTH = 1000;

export type Thread =
  paths['/api/v1/professional/responses/{responseId}/messages']['get']['responses'][200]['content']['application/json']['data'];
type Side = Thread['messages'][number]['authorSide'];

/** The written questions and answers before the choice (BR-38). Only the requester and this engineer see them. */
export function MessageThread({
  thread,
  side,
  lead,
  example,
  names,
  mayWrite,
  readOnly,
  onSend,
}: {
  thread: { data: Thread | undefined; error: Error | null; refetch: () => unknown };
  /** Whose screen this is: their side stands on the right. */
  side: Side;
  lead: string;
  /** Shown while nothing is written yet. */
  example: string;
  /** Who wrote a message that is not the person's own. */
  names: Record<Side, string>;
  mayWrite: boolean;
  /** Why this person cannot write, while the messages are open. */
  readOnly: string;
  /** Sends it, and puts the answer on the screen. */
  onSend: (message: string) => Promise<unknown>;
}) {
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string>();
  const send = useMutation({
    mutationFn: onSend,
    onSuccess: () => setText(''),
  });
  return (
    <Panel title="Questions and answers" lead={lead}>
      {!thread.data ? (
        <ListState error={thread.error} onRetry={thread.refetch} />
      ) : (
        <>
          {thread.data.messages.length === 0 ? (
            <p className="px-5 py-5 text-muted sm:px-6">{thread.data.open ? example : 'Nothing was asked.'}</p>
          ) : (
            <ol className="space-y-4 px-5 py-5 sm:px-6">
              {thread.data.messages.map(({ id, authorSide, mine, body, createdAt }) => (
                <li
                  key={id}
                  className={clsx(
                    'max-w-[85%] rounded-md border border-divider p-4',
                    authorSide === side ? 'ml-auto bg-primary-soft' : 'bg-surface',
                  )}
                >
                  <p className="text-sm font-semibold">{mine ? 'You' : names[authorSide]}</p>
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
                setProblem(message ? undefined : 'Write your message first');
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
            <p className="border-t border-divider px-5 py-4 text-muted sm:px-6">{readOnly}</p>
          )}
        </>
      )}
    </Panel>
  );
}
