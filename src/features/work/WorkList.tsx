import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { StatusLabel, type StatusLook } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';

import { machineText } from './names';
import type { MyResponse } from './queries';

interface Row {
  id: string;
  href: string;
  job: MyResponse['job'];
  status: { name: string; look: StatusLook };
  facts: string[];
}

/** The engineer's responses, or their assignments: one row for each job. */
export function WorkList({
  title,
  rows,
  empty,
  list,
}: {
  title: string;
  rows: Row[] | undefined;
  empty: { title: string; text: string };
  list: {
    error: Error | null;
    refetch: () => unknown;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
  };
}) {
  return (
    <>
      <Panel title={title}>
        {!rows ? (
          <ListState error={list.error} onRetry={list.refetch} />
        ) : rows.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-lg font-semibold">{empty.title}</p>
            <p className="mt-2 text-muted">{empty.text}</p>
          </div>
        ) : (
          <ul className="divide-y divide-divider">
            {rows.map(({ id, href, job, status, facts }) => (
              <li key={id}>
                <Link
                  href={href}
                  className="flex min-h-16 items-center gap-4 px-5 py-4 transition-colors duration-(--duration-fast) hover:bg-surface-alt sm:px-6"
                >
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <span className="min-w-0 break-words font-semibold">
                        {job?.title ?? 'A job that was removed'}
                      </span>
                      <StatusLabel look={status.look}>{status.name}</StatusLabel>
                    </span>
                    {job ? (
                      <span className="block break-words text-sm text-muted">
                        {[machineText(job), job.jobType.name, cityName[job.city], job.jobRef].join(' · ')}
                      </span>
                    ) : null}
                    <span className="block break-words text-sm">{facts.join(' · ')}</span>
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
