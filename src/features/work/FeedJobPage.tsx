'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { PhotoPanel } from '@/components/app/PhotoPanel';
import { buttonClass } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { cityName } from '@/features/account/useContexts';
import { urgencyName } from '@/features/jobs/names';
import { ApiError } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';

import { isId, machineText } from './names';
import { FEED_PATH, myResponsePath, useAnsweredJobs, useFeedJob, useWorkChanges, type FeedJob } from './queries';
import { ResponseForm } from './ResponseForm';
import { WorkLayout, type Worker } from './WorkLayout';

export function FeedJobPage() {
  const id = useSearchParams().get('id');
  return (
    <WorkLayout title="Job" lead="What needs to be done, and your response.">
      {(worker) => (
        <>
          <Link href={FEED_PATH} className="text-link inline-flex min-h-11 items-center">
            All open jobs
          </Link>
          {isId(id) ? <Loaded key={id} id={id} worker={worker} /> : <Gone />}
        </>
      )}
    </WorkLayout>
  );
}

const Gone = () => (
  <Notice kind="info">
    This job is not open any more, or it does not fit your profile. If you responded to it, you find it under
    “Responses”.
  </Notice>
);

function Loaded({ id, worker }: { id: string; worker: Worker }) {
  const { data: job, error, refetch } = useFeedJob(id);
  if (!job && error instanceof ApiError && error.code === 'NOT_FOUND') return <Gone />;
  if (!job) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  const schedule = job.preferredSchedule;
  return (
    <>
      <Panel title={job.title} lead={`Job reference ${job.jobRef}`}>
        <Facts
          facts={[
            ['Description', job.faultDescription],
            ['Machine', machineText(job)],
            ['Kind of work', job.jobType.name],
            ['Urgency', urgencyName[job.urgency]],
            ['City', [job.area, cityName[job.city]].filter(Boolean).join(', ')],
            ...(schedule
              ? ([
                  [
                    'When the work could be done',
                    [
                      schedule.from ? `from ${formatDate(schedule.from)}` : null,
                      schedule.to ? `until ${formatDate(schedule.to)}` : null,
                      schedule.note,
                    ]
                      .filter(Boolean)
                      .join(', '),
                  ],
                ] as const)
              : []),
            ...(job.requesterType
              ? ([
                  [
                    'Posted by',
                    job.requesterType === 'ORGANIZATION' ? 'A hospital or diagnostic centre' : 'Another engineer',
                  ],
                ] as const)
              : []),
            ...(job.responseCount === undefined ? [] : ([['Responses so far', String(job.responseCount)]] as const)),
            ['Posted on', formatDate(job.postedAt)],
          ]}
        />
      </Panel>
      {job.photos.length > 0 ? (
        <PhotoPanel title="Photos" photos={job.photos} subject={job.title} mayEdit={false} />
      ) : job.photoCount > 0 ? (
        <Notice kind="info">
          This job has {job.photoCount} {job.photoCount === 1 ? 'photo' : 'photos'}. You see them when you can respond
          to it.
        </Notice>
      ) : null}
      <Respond job={job} worker={worker} />
    </>
  );
}

function Respond({ job, worker }: { job: FeedJob; worker: Worker }) {
  const router = useRouter();
  const answered = useAnsweredJobs();
  const { refresh } = useWorkChanges();
  const responseId = answered.data?.get(job.id);
  if (responseId) {
    return (
      <Panel title="Your response">
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <p>You have already responded to this job.</p>
          <Link href={myResponsePath(responseId)} className={buttonClass()}>
            Open your response
          </Link>
        </div>
      </Panel>
    );
  }
  if (!worker.may('pro.jobs.respond')) {
    return (
      <Notice kind="info">
        <p>You can respond once our team has verified you.</p>
        <Link href="/app/professional/verification" className="text-link mt-1 inline-flex min-h-11 items-center">
          Open your verification
        </Link>
      </Notice>
    );
  }
  if (job.canRespondAs.length === 0) {
    return <Notice kind="info">This kind of work needs a verification that you do not have yet.</Notice>;
  }
  // The form waits, so that nobody fills it in for a job they already answered.
  if (answered.isPending) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={null} onRetry={answered.refetch} />
      </div>
    );
  }
  return (
    <Panel
      title="Respond to this job"
      lead="The requester sees your charge, your time, your experience and your profile, but not your name. You can respond once to each job."
    >
      <ResponseForm
        jobId={job.id}
        canRespondAs={job.canRespondAs}
        onSaved={(id) => {
          void refresh();
          router.push(myResponsePath(id));
        }}
      />
    </Panel>
  );
}
