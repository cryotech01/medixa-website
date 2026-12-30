'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { MessageThread } from '@/components/app/MessageThread';
import { Panel } from '@/components/app/Panel';
import { Button, buttonClass } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { quoteText } from '@/features/jobs/names';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';

import { isId, machineText, offerFacts, responseStatus } from './names';
import {
  ASSIGNMENTS_PATH,
  feedJobPath,
  RESPONSES_PATH,
  useMyMessages,
  useMyResponse,
  useWorkChanges,
  workCalls,
  type MyResponse,
} from './queries';
import { ResponseForm } from './ResponseForm';
import { WorkLayout, type Worker } from './WorkLayout';

export function MyResponsePage() {
  const id = useSearchParams().get('id');
  return (
    <WorkLayout title="Your response" lead="Your offer, and the questions of the requester.">
      {(worker) => (
        <>
          <Link href={RESPONSES_PATH} className="text-link inline-flex min-h-11 items-center">
            All your responses
          </Link>
          {isId(id) ? (
            <Loaded key={id} id={id} worker={worker} />
          ) : (
            <Notice kind="info">This response does not exist.</Notice>
          )}
        </>
      )}
    </WorkLayout>
  );
}

function Loaded({ id, worker }: { id: string; worker: Worker }) {
  const { data: response, error, refetch } = useMyResponse(id);
  const thread = useMyMessages(id);
  const changes = useWorkChanges();
  const [editing, setEditing] = useState<MyResponse>();
  // A new object for every change, so that the same words twice are announced twice.
  const [done, setDone] = useState<{ message: string }>();
  // The form or button that was used is gone, so the focus moves to the message.
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  if (!response) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  if (editing) {
    return (
      <Panel title="Change your response">
        <ResponseForm
          response={editing}
          onCancel={() => setEditing(undefined)}
          onSaved={async () => {
            await changes.refresh();
            setEditing(undefined);
            setDone({ message: 'Your changes are saved.' });
          }}
        />
      </Panel>
    );
  }
  const { job, quoteHistory } = response;
  const isWaiting = response.status === 'SUBMITTED' && job?.status === 'OPEN';
  const isOnHold = isWaiting && job.onHold;
  const { name, look, text } = responseStatus[response.status];
  return (
    <>
      {done ? (
        <div ref={message} tabIndex={-1} className="outline-none">
          <Notice kind="success">{done.message}</Notice>
        </div>
      ) : null}
      <Panel title={job?.title ?? 'A job that was removed'} lead={job ? `Job reference ${job.jobRef}` : undefined}>
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <StatusLabel look={isOnHold ? 'problem' : look}>{isOnHold ? 'On hold' : name}</StatusLabel>
          <p>
            {isOnHold
              ? 'The job is not shown for now. Your response is kept, but you cannot change it or write until the job is available again.'
              : text}
          </p>
          {job ? (
            <p className="break-words text-muted">
              {[machineText(job), job.jobType.name, cityName[job.city], `posted ${formatDate(job.postedAt)}`].join(
                ' · ',
              )}
            </p>
          ) : null}
          {response.status === 'SELECTED' ? (
            <Link href={ASSIGNMENTS_PATH} className={buttonClass()}>
              Open your assignments
            </Link>
          ) : isWaiting && !isOnHold && worker.may('pro.jobs.browse') ? (
            <Link href={feedJobPath(job.id)} className="text-link inline-flex min-h-11 items-center">
              Read the whole job
            </Link>
          ) : null}
        </div>
      </Panel>
      <Panel title="Your offer" lead={`Sent on ${formatDate(response.respondedAt)}`}>
        <Facts
          facts={[
            ...offerFacts(response),
            ...(quoteHistory.length > 0
              ? ([
                  [
                    'Earlier charges',
                    quoteHistory
                      .map((entry) => `${quoteText(entry.quote).amount}, until ${formatDate(entry.changedAt)}`)
                      .join('\n'),
                  ],
                ] as const)
              : []),
          ]}
        />
        {isWaiting ? (
          <div className="flex flex-wrap items-start gap-3 border-t border-divider px-5 py-5 sm:px-6">
            {!isOnHold && worker.may('pro.jobs.respond') ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setDone(undefined);
                  setEditing(response);
                }}
              >
                Change your response
              </Button>
            ) : null}
            <Withdraw
              id={id}
              onDone={async () => {
                await changes.refresh();
                setDone({ message: 'Your response is withdrawn.' });
              }}
            />
          </div>
        ) : null}
      </Panel>
      <MessageThread
        thread={thread}
        side="PROFESSIONAL"
        lead="In writing, before the requester chooses. Only the requester and you see them."
        example="Nothing written yet. You can ask about the machine or the fault."
        names={{ REQUESTER: 'The requester', PROFESSIONAL: 'You' }}
        mayWrite={worker.may('pro.thread.post')}
        readOnly="You can write here while you are verified."
        onSend={async (body) => changes.messages(id, (await workCalls.write(id, body)).data)}
      />
    </>
  );
}

function Withdraw({ id, onDone }: { id: string; onDone: () => Promise<unknown> }) {
  const withdraw = useMutation({ mutationFn: () => workCalls.withdraw(id).then(onDone) });
  return (
    <div className="space-y-3">
      <ConfirmButton
        question="Withdraw your response? You cannot respond to this job again."
        confirmLabel="Yes, withdraw it"
        pending={withdraw.isPending}
        pendingLabel="Withdrawing…"
        onConfirm={() => withdraw.mutate()}
      >
        Withdraw your response
      </ConfirmButton>
      {withdraw.error ? <Notice kind="error">{errorMessage(withdraw.error)}</Notice> : null}
    </div>
  );
}
