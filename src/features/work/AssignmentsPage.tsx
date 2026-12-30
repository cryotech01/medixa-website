'use client';

import { useState } from 'react';

import { Select } from '@/components/ui/Select';
import { quoteText } from '@/features/jobs/names';
import { formatDate } from '@/lib/format/dates';

import { assignmentStatus } from './names';
import { assignmentPath, useConnects, useMyAssignments, type Assignment } from './queries';
import { WorkLayout } from './WorkLayout';
import { WorkList } from './WorkList';

export function AssignmentsPage() {
  return (
    <WorkLayout title="Your assignments" lead="The jobs you were chosen for." hasTabs>
      {() => <Assignments />}
    </WorkLayout>
  );
}

function Assignments() {
  const [status, setStatus] = useState<Assignment['status'] | ''>('');
  const list = useMyAssignments(status);
  const connects = useConnects();
  return (
    <>
      <div className="sm:max-w-xs">
        <Select
          label="Show"
          options={[
            { value: '', label: 'All assignments' },
            ...Object.entries(assignmentStatus).map(([value, { name }]) => ({ value, label: name })),
          ]}
          value={status}
          onChange={(event) => setStatus(event.target.value as Assignment['status'] | '')}
        />
      </div>
      <WorkList
        title="Chosen for"
        list={list}
        empty={
          status
            ? { title: 'Nothing fits this choice', text: 'Choose something else above.' }
            : { title: 'No assignments yet', text: 'When a requester chooses you, the job appears here.' }
        }
        rows={list.data?.pages
          .flatMap((page) => page.data)
          .map(({ id, job, response, selectedAt, organization, ...assignment }) => ({
            id,
            href: assignmentPath(id),
            job,
            status: assignmentStatus[assignment.status],
            facts: [
              ...(organization ? [organization.name] : []),
              ...(response ? [quoteText(response.quote).amount] : []),
              `chosen ${formatDate(selectedAt)}`,
            ],
          }))}
      />
      {connects.data ? (
        <p className="text-muted">
          Introductions this month: {connects.data.month.used}. They are free and without a limit during the trial.
        </p>
      ) : null}
    </>
  );
}
