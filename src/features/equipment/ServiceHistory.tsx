'use client';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/format/dates';

import { useServiceHistory, type HistoryItem } from './queries';

const statusText: Record<string, string> = {
  OPEN: 'Open',
  PROFESSIONAL_SELECTED: 'Engineer selected',
  IN_PROGRESS: 'In progress',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};
const outcomeText: Record<NonNullable<HistoryItem['outcome']>, string> = {
  YES: 'Resolved',
  PARTIALLY: 'Partly resolved',
  NO: 'Not resolved',
  UNCONFIRMED: 'Closed without an answer',
};

/** The jobs on this machine, newest first. They get links once the job screens exist (W6). */
export function ServiceHistory({ orgId, equipmentId }: { orgId: string; equipmentId: string }) {
  const list = useServiceHistory(orgId, equipmentId);
  const jobs = list.data?.pages.flatMap((page) => page.data) ?? [];
  return (
    <Panel title="Service history">
      {!list.data ? (
        <ListState error={list.error} onRetry={list.refetch} />
      ) : jobs.length === 0 ? (
        <p className="px-5 py-5 text-muted sm:px-6">No jobs on this machine yet.</p>
      ) : (
        <ul className="divide-y divide-divider">
          {jobs.map(({ jobId, jobRef, title, jobType, status, postedAt, closedAt, outcome }) => (
            <li key={jobId} className="px-5 py-4 sm:px-6">
              <p className="break-words font-semibold">{title}</p>
              <p className="break-words text-sm text-muted">
                {[
                  jobType.name,
                  jobRef,
                  `posted ${formatDate(postedAt)}`,
                  closedAt ? `closed ${formatDate(closedAt)}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p className="mt-1 text-sm font-medium">
                {outcome ? outcomeText[outcome] : (statusText[status] ?? status)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {list.hasNextPage ? (
        <div className="border-t border-divider px-5 py-5 sm:px-6">
          <Button
            variant="secondary"
            pending={list.isFetchingNextPage}
            pendingLabel="Loading…"
            onClick={() => void list.fetchNextPage()}
          >
            Show older
          </Button>
        </div>
      ) : null}
    </Panel>
  );
}
