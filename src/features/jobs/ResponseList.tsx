'use client';

import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { capabilityName } from '@/features/professional/queries';
import { formatDateTime } from '@/lib/format/dates';

import { quoteText } from './names';
import { responsePath, useResponses, type Owner } from './queries';

const counted = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** The responses side by side: charge, availability and experience. Names come with the introduction (OD-07). */
export function ResponseList({ owner, jobId }: { owner: Owner; jobId: string }) {
  const responses = useResponses(owner, jobId);
  return (
    <Panel title="Responses" lead="Only from people our team has verified. Open one to ask questions and to choose.">
      {!responses.data ? (
        <ListState error={responses.error} onRetry={responses.refetch} />
      ) : responses.data.length === 0 ? (
        <p className="px-5 py-8 text-muted sm:px-6">No responses yet. We notify you when someone responds.</p>
      ) : (
        <ul className="grid gap-4 p-5 sm:p-6 md:grid-cols-2">
          {responses.data.map((response) => {
            const { amount, meaning } = quoteText(response.quote);
            const { experienceYears, jobsCompleted } = response.responder;
            return (
              <li key={response.id}>
                <Link
                  href={responsePath(owner, jobId, response.id)}
                  className="lift group flex h-full flex-col gap-3 rounded-lg border border-divider bg-surface p-5 hover:border-primary"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block break-words text-xl font-bold">{amount}</span>
                      <span className="block text-sm text-muted">{meaning}</span>
                    </span>
                    <CaretRight aria-hidden="true" size={20} className="mt-1 shrink-0 text-primary" />
                  </span>
                  <span className="block">
                    <span className="block font-semibold">{capabilityName[response.respondedAs]}</span>
                    <span className="block text-sm text-muted">
                      {counted(experienceYears, 'year', 'years')} of experience ·{' '}
                      {counted(jobsCompleted, 'job', 'jobs')} done through DOTMEDIXA
                    </span>
                  </span>
                  <span className="block text-sm">
                    Available from {formatDateTime(response.availability.earliestAt)}
                  </span>
                  {response.threadMessageCount > 0 ? (
                    <span className="block text-sm font-semibold text-primary">
                      {counted(response.threadMessageCount, 'message', 'messages')}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
