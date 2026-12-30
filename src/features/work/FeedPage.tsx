'use client';

import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { Select } from '@/components/ui/Select';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { urgencyName } from '@/features/jobs/names';
import { useJobTypes } from '@/features/jobs/queries';
import { useCatalog } from '@/lib/api/catalog';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';

import { machineText } from './names';
import { feedJobPath, useAnsweredJobs, useFeed, useWorkChanges, type FeedFilter, type FeedRow } from './queries';
import { WorkLayout, type Worker } from './WorkLayout';

export function FeedPage() {
  return (
    <WorkLayout title="Find work" lead="Open jobs that fit your skills, machines and cities, newest first." hasTabs>
      {(worker) =>
        worker.may('pro.jobs.browse') ? (
          <Feed worker={worker} />
        ) : (
          <Notice kind="info">You cannot look at jobs at the moment.</Notice>
        )
      }
    </WorkLayout>
  );
}

function Feed({ worker: { profile, may } }: { worker: Worker }) {
  const [filter, setFilter] = useState<FeedFilter>({});
  const list = useFeed(filter);
  const answered = useAnsweredJobs();
  const catalog = useCatalog();
  const jobTypes = useJobTypes();
  const { newJobs } = useWorkChanges();
  const jobs = list.data?.pages.flatMap((page) => page.data) ?? [];
  const capabilities = profile.capabilities.map(({ type }) => type);

  const choice = (name: keyof FeedFilter, all: string, options: { value: string; label: string }[]) => ({
    options: [{ value: '', label: all }, ...options],
    value: filter[name] ?? '',
    onChange: ({ target: { value } }: { target: { value: string } }) => {
      const others = { ...filter };
      delete others[name];
      setFilter(value ? { ...others, [name]: value } : others);
    },
  });
  return (
    <>
      {may('pro.jobs.respond') ? null : (
        <Notice kind="info">
          <p>You see the newest jobs in short. You can respond once our team has verified you.</p>
          <Link href="/app/professional/verification" className="text-link mt-1 inline-flex min-h-11 items-center">
            Open your verification
          </Link>
        </Notice>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Select
          label="City"
          {...choice(
            'city',
            'All cities',
            profile.serviceCities.map((city) => ({ value: city, label: cityName[city] })),
          )}
        />
        <Select
          label="Machine"
          {...choice(
            'categoryId',
            'All machines',
            catalog.data?.categories.filter(({ value }) => profile.supportedCategoryIds.includes(value)) ?? [],
          )}
        />
        <Select
          label="Kind of work"
          {...choice(
            'jobType',
            'All kinds',
            jobTypes.data
              ?.filter(({ respondingCapabilities }) =>
                respondingCapabilities.some((capability) => capabilities.includes(capability)),
              )
              .map(({ key, name }) => ({ value: key, label: name })) ?? [],
          )}
        />
        <Select
          label="Urgency"
          {...choice(
            'urgency',
            'Any urgency',
            Object.entries(urgencyName).map(([value, label]) => ({ value, label })),
          )}
        />
      </div>
      <Panel title="Open jobs">
        {!list.data ? (
          <ListState error={list.error} onRetry={list.refetch} />
        ) : jobs.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-lg font-semibold">
              {Object.keys(filter).length > 0 ? 'Nothing fits this choice' : 'No open jobs for you right now'}
            </p>
            <p className="mt-2 text-muted">
              {Object.keys(filter).length > 0
                ? 'Choose something else above.'
                : 'We notify you when a job is posted that fits your profile.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-divider">
            {jobs.map((job) => (
              <li key={job.id}>
                <Row job={job} isAnswered={answered.data?.has(job.id) ?? false} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {list.data && list.error ? <Notice kind="error">{errorMessage(list.error)}</Notice> : null}
      <div className="flex flex-wrap gap-3">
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
        {list.data ? (
          <Button variant="secondary" onClick={() => void newJobs()}>
            Look for new jobs
          </Button>
        ) : null}
      </div>
    </>
  );
}

function Row({ job, isAnswered }: { job: FeedRow; isAnswered: boolean }) {
  return (
    <Link
      href={feedJobPath(job.id)}
      className="flex min-h-16 items-center gap-4 px-5 py-4 transition-colors duration-(--duration-fast) hover:bg-surface-alt sm:px-6"
    >
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="min-w-0 break-words font-semibold">{job.title}</span>
          {isAnswered ? <StatusLabel look="good">You responded</StatusLabel> : null}
        </span>
        <span className="block break-words text-sm text-muted">
          {[
            machineText(job),
            job.jobType.name,
            [job.area, cityName[job.city]].filter(Boolean).join(', '),
            `posted ${formatDate(job.postedAt)}`,
          ].join(' · ')}
        </span>
        <span className="block text-sm">
          <span className={job.urgency === 'CRITICAL' ? 'font-semibold text-danger' : 'font-semibold'}>
            Urgency: {urgencyName[job.urgency].toLowerCase()}
          </span>
          {job.responseCount === undefined ? null : (
            <span className="text-muted">
              {' · '}
              {job.responseCount === 0
                ? 'no responses yet'
                : `${job.responseCount} ${job.responseCount === 1 ? 'response' : 'responses'}`}
            </span>
          )}
        </span>
      </span>
      <CaretRight aria-hidden="true" size={20} className="shrink-0 text-primary" />
    </Link>
  );
}
