'use client';

import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button, buttonClass } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { Select } from '@/components/ui/Select';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { formatDate } from '@/lib/format/dates';
import { useSession } from '@/lib/session/useSession';

import { JobsLayout, type Requester } from './JobsLayout';
import { equipmentName, statusLook, statusName, urgencyName } from './names';
import { jobPath, ownerQuery, useJobs, type JobRow } from './queries';

export function JobListPage() {
  return (
    <JobsLayout
      forOrganization={{ title: 'Jobs', lead: 'Post a fault, compare the responses, and choose one engineer.' }}
      forEngineer={{ title: 'Your requests', lead: 'Find a helper or a specialist for your own work.' }}
    >
      {(requester) => <JobList key={requester.owner} requester={requester} />}
    </JobsLayout>
  );
}

function JobList({ requester: { owner, mayPost } }: { requester: Requester }) {
  const session = useSession();
  const [status, setStatus] = useState<JobRow['status'] | ''>('');
  const [mineOnly, setMineOnly] = useState(false);
  const list = useJobs(owner, {
    ...(status ? { status } : {}),
    ...(mineOnly && session.status === 'signedIn' ? { postedBy: session.user.id } : {}),
  });
  const jobs = list.data?.pages.flatMap((page) => page.data) ?? [];
  const isFiltered = status !== '' || mineOnly;
  return (
    <>
      {mayPost ? (
        <Link href={`/app/jobs/new?${ownerQuery(owner)}`} className={buttonClass()}>
          {owner ? 'Post a job' : 'Post a request'}
        </Link>
      ) : owner ? null : (
        <Notice kind="info">
          <p>You can post requests once our team has verified you as a service engineer.</p>
          <Link href="/app/professional/verification" className="text-link mt-1 inline-flex min-h-11 items-center">
            Open your verification
          </Link>
        </Notice>
      )}
      <div className="grid gap-4 sm:max-w-xl sm:grid-cols-2">
        <Select
          label="Show"
          options={[
            { value: '', label: owner ? 'All jobs' : 'All requests' },
            ...Object.entries(statusName).map(([value, label]) => ({ value, label })),
          ]}
          value={status}
          onChange={(event) => setStatus(event.target.value as JobRow['status'] | '')}
        />
        {owner ? (
          <Select
            label="Posted by"
            options={[
              { value: '', label: 'Everyone' },
              { value: 'me', label: 'Me' },
            ]}
            value={mineOnly ? 'me' : ''}
            onChange={(event) => setMineOnly(event.target.value === 'me')}
          />
        ) : null}
      </div>
      <Panel title={owner ? 'Posted jobs' : 'Posted requests'}>
        {!list.data ? (
          <ListState error={list.error} onRetry={list.refetch} />
        ) : jobs.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-lg font-semibold">{isFiltered ? 'Nothing fits this choice' : 'Nothing posted yet'}</p>
            <p className="mt-2 text-muted">
              {isFiltered
                ? 'Choose something else above.'
                : 'What you post appears here, with the responses and the charge of each engineer.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-divider">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link
                  href={jobPath(owner, job.id)}
                  className="flex min-h-16 items-center gap-4 px-5 py-4 transition-colors duration-(--duration-fast) hover:bg-surface-alt sm:px-6"
                >
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <span className="min-w-0 break-words font-semibold">{job.title}</span>
                      <StatusLabel look={statusLook[job.status]}>
                        {job.status === 'OPEN' && (job.pausedAt || job.hidden) ? 'On hold' : statusName[job.status]}
                      </StatusLabel>
                    </span>
                    <span className="block break-words text-sm text-muted">
                      {[
                        equipmentName(job),
                        job.jobType.name,
                        cityName[job.city],
                        `urgency: ${urgencyName[job.urgency].toLowerCase()}`,
                        `posted ${formatDate(job.postedAt)}`,
                        job.jobRef,
                      ].join(' · ')}
                    </span>
                    {job.status === 'OPEN' ? (
                      <span className={job.responseCount > 0 ? 'block font-semibold text-primary' : 'block text-muted'}>
                        {job.responseCount === 0
                          ? 'No responses yet'
                          : `${job.responseCount} ${job.responseCount === 1 ? 'response' : 'responses'}`}
                      </span>
                    ) : null}
                  </span>
                  <CaretRight aria-hidden="true" size={20} className="shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {list.hasNextPage ? (
        <Button
          variant="secondary"
          pending={list.isFetchingNextPage}
          pendingLabel="Loading…"
          onClick={() => void list.fetchNextPage()}
        >
          Show more
        </Button>
      ) : null}
    </>
  );
}
