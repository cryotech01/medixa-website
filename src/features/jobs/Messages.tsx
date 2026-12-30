'use client';

import { MessageThread } from '@/components/app/MessageThread';

import { jobCalls, useMessages, useShowJob, type Owner } from './queries';

/** The messages of one response, from the requester's side. */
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
  return (
    <MessageThread
      thread={thread}
      side="REQUESTER"
      lead={`In writing, before you choose. Only ${owner ? 'your organization' : 'you'} and this engineer see them.`}
      example="Nothing asked yet. For example: is a spare part included?"
      names={{ REQUESTER: 'A colleague', PROFESSIONAL: 'The engineer' }}
      mayWrite={mayWrite}
      readOnly="Only the person who posted the job, or an admin, can write here."
      onSend={async (message) =>
        show.messages(jobId, responseId, (await jobCalls(owner).write(jobId, responseId, message)).data)
      }
    />
  );
}
