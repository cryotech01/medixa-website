'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { EndAction } from '@/components/app/EndAction';
import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Notice } from '@/components/ui/Notice';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { formatDate } from '@/lib/format/dates';

import { assignmentStatus, isId, machineText, offerFacts } from './names';
import {
  ASSIGNMENTS_PATH,
  myResponsePath,
  useMyAssignment,
  useWorkChanges,
  workCalls,
  type Assignment,
} from './queries';
import { WorkLayout, type Worker } from './WorkLayout';

export function AssignmentPage() {
  const id = useSearchParams().get('id');
  return (
    <WorkLayout title="Assignment" lead="A job you were chosen for, and what comes next.">
      {(worker) => (
        <>
          <Link href={ASSIGNMENTS_PATH} className="text-link inline-flex min-h-11 items-center">
            All your assignments
          </Link>
          {isId(id) ? (
            <Loaded key={id} id={id} worker={worker} />
          ) : (
            <Notice kind="info">This assignment does not exist.</Notice>
          )}
        </>
      )}
    </WorkLayout>
  );
}

const cancelledBy = {
  REQUESTER: 'The requester took the choice back, or cancelled the job.',
  PROFESSIONAL: 'You declined. The job is open again for the requester.',
  STAFF: 'Our team cancelled the introduction.',
  SYSTEM: 'It ended automatically, because the job or a verification changed.',
};

/** What the status means for the engineer, and what comes next. */
function nextStep({ status, job, cancellation }: Assignment): string {
  switch (status) {
    case 'PENDING_INTRODUCTION':
      return `Our coordinator calls you and introduces you to the requester. Keep your phone reachable${job ? ` and the job reference ${job.jobRef} ready` : ''}.`;
    case 'CONNECTED':
      return 'You have been introduced. You agree the work and the payment directly with the requester.';
    case 'NOT_TAKEN':
      return 'You were introduced, but the work did not go ahead.';
    case 'COMPLETED':
      return 'The job is closed.';
    case 'CANCELLED':
      return cancellation ? cancelledBy[cancellation.side] : 'It was cancelled.';
  }
}

function Loaded({ id, worker }: { id: string; worker: Worker }) {
  const { data: assignment, error, refetch } = useMyAssignment(id);
  const { refresh } = useWorkChanges();
  const [isDeclined, setIsDeclined] = useState(false);
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isDeclined) message.current?.focus();
  }, [isDeclined]);

  if (!assignment) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  const { job, response, organization, status, selectedAt, connectedAt } = assignment;
  const { name, look } = assignmentStatus[status];
  return (
    <>
      {isDeclined ? (
        <div ref={message} tabIndex={-1} className="outline-none">
          <Notice kind="success">You have declined. The requester is told, without your reason.</Notice>
        </div>
      ) : null}
      <Panel title={job?.title ?? 'A job that was removed'} lead={job ? `Job reference ${job.jobRef}` : undefined}>
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <StatusLabel look={look}>{name}</StatusLabel>
          <p>{nextStep(assignment)}</p>
        </div>
      </Panel>
      {organization ? <Requester organization={organization} /> : null}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="The job">
          <Facts
            facts={[
              ...(job
                ? ([
                    ['Machine', machineText(job)],
                    ['Kind of work', job.jobType.name],
                    ['City', cityName[job.city]],
                  ] as const)
                : []),
              ['Chosen on', formatDate(selectedAt)],
              ...(connectedAt ? ([['Introduced on', formatDate(connectedAt)]] as const) : []),
            ]}
          />
        </Panel>
        {response ? (
          <Panel title="Your offer">
            <Facts facts={offerFacts(response)} />
            <div className="border-t border-divider px-5 py-3 sm:px-6">
              <Link href={myResponsePath(response.id)} className="text-link inline-flex min-h-11 items-center">
                Read the messages
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>
      {status === 'PENDING_INTRODUCTION' && worker.may('pro.assignments.wrapUp') ? (
        <EndAction
          title="Decline this job"
          text="If you cannot take the job after all, decline before the introduction."
          explanation="The job opens again for the requester, and you cannot respond to it again. Only our team sees your reason."
          label="Yes, decline"
          isReasonOptional
          onSend={async (reason) => {
            await workCalls.decline(id, reason);
            await refresh();
            setIsDeclined(true);
          }}
        />
      ) : null}
    </>
  );
}

/** The API sends it only once both sides are introduced (OD-15). */
function Requester({
  organization: { name, logo, address },
}: {
  organization: NonNullable<Assignment['organization']>;
}) {
  return (
    <Panel title="The requester">
      <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
        {logo ? (
          <Image
            src={logo.thumbnailUrl}
            alt=""
            width={56}
            height={56}
            unoptimized
            className="size-14 shrink-0 rounded-md object-contain"
          />
        ) : null}
        <div className="min-w-0 break-words">
          <p className="text-lg font-semibold">{name}</p>
          <p>
            {[address.line1, address.line2, address.locality, `${cityName[address.city]} ${address.pincode}`]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>
      </div>
    </Panel>
  );
}
