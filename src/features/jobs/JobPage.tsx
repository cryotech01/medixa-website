'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { EndAction } from '@/components/app/EndAction';
import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { PhotoPanel } from '@/components/app/PhotoPanel';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { machinePath } from '@/features/equipment/queries';
import { formatDate } from '@/lib/format/dates';

import { AssignmentPanel } from './AssignmentPanel';
import { CloseJob, JobFeedback, NotTaken } from './CloseOut';
import { JobForm } from './JobForm';
import { JobHistory } from './JobHistory';
import { JobProgress } from './JobProgress';
import { JobsLayout, type Requester } from './JobsLayout';
import { equipmentName, outcomeName, statusLook, statusName, urgencyName } from './names';
import { jobCalls, jobsPath, useJob, useJobHistory, useRefreshJobs, useShowJob, type Job } from './queries';
import { ResponseList } from './ResponseList';

export const isId = (id: string | null): id is string => /^[a-f0-9]{24}$/.test(id ?? '');

export function JobPage() {
  const id = useSearchParams().get('id');
  return (
    <JobsLayout
      forOrganization={{ title: 'Job', lead: 'Its responses, photos and history.' }}
      forEngineer={{ title: 'Request', lead: 'Its responses, photos and history.' }}
    >
      {(requester) => (
        <>
          <Link href={jobsPath(requester.owner)} className="text-link inline-flex min-h-11 items-center">
            {requester.owner ? 'All jobs' : 'All requests'}
          </Link>
          {isId(id) ? (
            <Loaded key={id} id={id} requester={requester} />
          ) : (
            <Notice kind="info">This job does not exist.</Notice>
          )}
        </>
      )}
    </JobsLayout>
  );
}

function Loaded({ id, requester }: { id: string; requester: Requester }) {
  const { owner } = requester;
  const { data: job, error, refetch } = useJob(owner, id);
  const history = useJobHistory(owner, id);
  const refresh = useRefreshJobs(owner);
  const show = useShowJob(owner);
  const [editing, setEditing] = useState<Job>();
  // A new object for every change, so that the same words twice are announced twice.
  const [done, setDone] = useState<{ message: string }>();
  // The form that was used is gone, so the focus moves to the message.
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  // Someone else moved the job on, for example our coordinator: the rest of the page follows.
  const newest = history.data?.at(-1)?.to;
  const status = job?.status;
  useEffect(() => {
    if (newest && status && newest !== status) void refetch();
  }, [newest, status, refetch]);

  if (!job) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  if (editing) {
    return (
      <Panel title={`Edit ${editing.title}`}>
        <JobForm
          owner={owner}
          job={editing}
          onCancel={() => setEditing(undefined)}
          onSaved={async () => {
            await refresh();
            setEditing(undefined);
            setDone({ message: 'Your changes are saved.' });
          }}
        />
      </Panel>
    );
  }
  const calls = jobCalls(owner);
  const isOpen = job.status === 'OPEN';
  const mayEdit = isOpen && requester.mayManage(job);
  const mayEnd = requester.mayEnd(job);
  const isActive = isOpen || job.status === 'PROFESSIONAL_SELECTED' || job.status === 'IN_PROGRESS';
  const schedule = job.preferredSchedule;
  return (
    <>
      {done ? (
        <div ref={message} tabIndex={-1} className="outline-none">
          <Notice kind="success">{done.message}</Notice>
        </div>
      ) : null}
      <Panel title={job.title} lead={`Job reference ${job.jobRef}`}>
        <div className="space-y-5 px-5 py-5 sm:px-6">
          <JobProgress status={job.status} />
          <NextStep job={job} requester={requester} />
        </div>
      </Panel>
      {isOpen ? <ResponseList owner={owner} jobId={id} /> : null}
      {job.status === 'PROFESSIONAL_SELECTED' || job.status === 'IN_PROGRESS' || job.status === 'CLOSED' ? (
        <AssignmentPanel owner={owner} jobId={id} />
      ) : null}
      {mayEnd && job.status === 'IN_PROGRESS' ? (
        <CloseJob
          owner={owner}
          jobId={id}
          onDone={async () => {
            await refresh();
            setDone({ message: 'It is closed. Thank you for telling us how it went.' });
          }}
        />
      ) : null}
      {mayEnd && job.status === 'CLOSED' ? <JobFeedback owner={owner} jobId={id} /> : null}
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Details">
          <Facts
            facts={[
              ['Description', job.faultDescription],
              ['Kind of work', job.jobType.name],
              [
                'Machine',
                owner && job.equipmentId ? (
                  <Link
                    key="machine"
                    href={machinePath(owner, job.equipmentId)}
                    className="text-link inline-flex min-h-11 items-center"
                  >
                    {equipmentName(job)}
                  </Link>
                ) : (
                  equipmentName(job)
                ),
              ],
              ['Urgency', urgencyName[job.urgency]],
              ['City', [job.area, cityName[job.city]].filter(Boolean).join(', ')],
              [
                'When the work could be done',
                [
                  schedule?.from ? `from ${formatDate(schedule.from)}` : null,
                  schedule?.to ? `until ${formatDate(schedule.to)}` : null,
                  schedule?.note,
                ]
                  .filter(Boolean)
                  .join(', '),
              ],
              ['Posted on', formatDate(job.postedAt)],
            ]}
          />
          {mayEdit ? (
            <div className="border-t border-divider px-5 py-5 sm:px-6">
              <Button
                variant="secondary"
                onClick={() => {
                  setDone(undefined);
                  setEditing(job);
                }}
              >
                Edit the details
              </Button>
            </div>
          ) : null}
        </Panel>
        <div className="space-y-6">
          <PhotoPanel
            title="Photos"
            lead={mayEdit ? 'Up to 5. Show the fault, not name boards, people or patient data.' : undefined}
            photos={job.photos}
            subject={job.title}
            mayEdit={mayEdit}
            onAdd={async (file) => show.job((await calls.addPhoto(id, file)).data)}
            onRemove={async (photoId) => show.job((await calls.removePhoto(id, photoId)).data)}
          />
          <JobHistory owner={owner} history={history} />
        </div>
      </div>
      {mayEnd && job.status === 'PROFESSIONAL_SELECTED' ? (
        <EndAction
          key="choice"
          title="Take your choice back"
          text="Until the introduction you can still choose someone else."
          explanation="The job opens again with its other responses, and the engineer is told, without your reason."
          label="Yes, take it back"
          isReasonOptional
          onSend={async (reason) => {
            await calls.takeChoiceBack(id, reason);
            await refresh();
            setDone({ message: 'The job is open again. You can choose someone else.' });
          }}
        />
      ) : null}
      {mayEnd && job.status === 'IN_PROGRESS' ? (
        <NotTaken
          owner={owner}
          jobId={id}
          onDone={async () => {
            await refresh();
            setDone({ message: 'The job is open again. You can choose someone else.' });
          }}
        />
      ) : null}
      {mayEnd && isActive ? (
        <EndAction
          key="cancel"
          title={owner ? 'Cancel the job' : 'Cancel the request'}
          text="For work that is no longer needed. Everyone who responded sees that it is closed."
          explanation={
            job.status === 'IN_PROGRESS'
              ? 'You have already been introduced, so a reason is needed. This cannot be undone.'
              : 'This cannot be undone.'
          }
          label="Yes, cancel it"
          isReasonOptional={job.status !== 'IN_PROGRESS'}
          onSend={async (reason) => {
            await calls.cancel(id, reason);
            await refresh();
            setDone({ message: 'It is cancelled.' });
          }}
        />
      ) : null}
    </>
  );
}

/** What the status means for the person, and what comes next. */
function NextStep({ job, requester }: { job: Job; requester: Requester }) {
  const isOnHold = job.status === 'OPEN' && (job.hidden !== null || job.pausedAt !== null);
  let text: string;
  switch (job.status) {
    case 'OPEN':
      if (job.hidden) {
        text = `Our team has hidden this job from engineers. Reason: ${job.hidden.reason}`;
      } else if (job.pausedAt) {
        text = 'Engineers cannot see this job until your organization is verified. Your responses are kept.';
      } else if (job.responseCount === 0) {
        text = `Verified engineers who fit this job can see it and respond. It stays open until ${formatDate(job.expiresAt)}.`;
      } else {
        text = `Compare the responses, ask your questions, and choose one before ${formatDate(job.expiresAt)}.`;
      }
      break;
    case 'PROFESSIONAL_SELECTED':
      text = `Our coordinator introduces both of you by phone. Keep the job reference ${job.jobRef} ready.`;
      break;
    case 'IN_PROGRESS':
      text = `You have been introduced. You agree the work and the payment directly with the engineer.${requester.mayEnd(job) ? ' When the work is finished, tell us how it went.' : ''}`;
      break;
    case 'CLOSED':
      text = job.outcome ? `${outcomeName[job.outcome.resolved]}.` : 'The work is finished.';
      break;
    case 'CANCELLED':
      text = 'This job was cancelled. Engineers no longer see it.';
      break;
    case 'EXPIRED':
      text = 'Nobody was chosen in time. Post the job again if you still need it.';
      break;
  }
  return (
    <div className="space-y-3">
      <StatusLabel look={isOnHold ? 'problem' : statusLook[job.status]}>
        {isOnHold ? 'On hold' : statusName[job.status]}
      </StatusLabel>
      <p className="break-words">{text}</p>
      {job.outcome?.notes ? <p className="break-words text-muted">{job.outcome.notes}</p> : null}
      {job.status === 'PROFESSIONAL_SELECTED' && requester.needsVerification ? (
        <p className="text-muted">
          This is your first introduction, so our team verifies your organization before the call.
        </p>
      ) : null}
    </div>
  );
}
