'use client';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { formatDateTime } from '@/lib/format/dates';

import { statusName } from './names';
import type { HistoryEntry, Owner, useJobHistory } from './queries';

function what({ from, to, actorRole }: HistoryEntry): string {
  if (from === null) return 'Posted';
  if (to !== 'OPEN') return to === 'IN_PROGRESS' ? 'Introduced by our coordinator' : statusName[to];
  if (from === 'IN_PROGRESS') return 'Open again: the work was not taken';
  if (actorRole === 'PROFESSIONAL') return 'Open again: the engineer declined';
  return actorRole === 'REQUESTER' ? 'Open again: the choice was taken back' : 'Open again: no introduction took place';
}

/** What happened to the job, newest first. The API says which side acted, never who. */
export function JobHistory({ owner, history }: { owner: Owner; history: ReturnType<typeof useJobHistory> }) {
  const who = {
    REQUESTER: owner ? 'your organization' : 'you',
    PROFESSIONAL: 'the engineer',
    STAFF: 'DOTMEDIXA',
    SYSTEM: 'automatic',
  };
  return (
    <Panel title="History">
      {!history.data ? (
        <ListState error={history.error} onRetry={history.refetch} />
      ) : (
        <ol className="divide-y divide-divider">
          {[...history.data].reverse().map((entry) => (
            <li key={`${entry.at}${entry.to}`} className="px-5 py-3 sm:px-6">
              <p className="font-medium">{what(entry)}</p>
              {entry.reason ? <p className="break-words text-sm">Reason: {entry.reason}</p> : null}
              <p className="text-sm text-muted">
                <time dateTime={entry.at}>{formatDateTime(entry.at)}</time> · {who[entry.actorRole]}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
