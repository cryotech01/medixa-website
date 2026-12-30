'use client';

import { useState } from 'react';

import { Select } from '@/components/ui/Select';
import { quoteText } from '@/features/jobs/names';
import { formatDate } from '@/lib/format/dates';

import { responseStatus } from './names';
import { myResponsePath, useMyResponses, type MyResponse } from './queries';
import { WorkLayout } from './WorkLayout';
import { WorkList } from './WorkList';

export function MyResponsesPage() {
  return (
    <WorkLayout title="Your responses" lead="The jobs you answered, and what became of them." hasTabs>
      {() => <Responses />}
    </WorkLayout>
  );
}

function Responses() {
  const [status, setStatus] = useState<MyResponse['status'] | ''>('');
  const list = useMyResponses(status);
  return (
    <>
      <div className="sm:max-w-xs">
        <Select
          label="Show"
          options={[
            { value: '', label: 'All responses' },
            ...Object.entries(responseStatus).map(([value, { name }]) => ({ value, label: name })),
          ]}
          value={status}
          onChange={(event) => setStatus(event.target.value as MyResponse['status'] | '')}
        />
      </div>
      <WorkList
        title="Sent responses"
        list={list}
        empty={
          status
            ? { title: 'Nothing fits this choice', text: 'Choose something else above.' }
            : { title: 'No responses yet', text: 'Open a job under “Find work” and send your charge and your time.' }
        }
        rows={list.data?.pages
          .flatMap((page) => page.data)
          .map(({ id, job, quote, respondedAt, threadMessageCount, ...response }) => ({
            id,
            href: myResponsePath(id),
            job,
            status:
              response.status === 'SUBMITTED' && job?.onHold
                ? { name: 'On hold', look: 'problem' }
                : responseStatus[response.status],
            facts: [
              quoteText(quote).amount,
              `sent ${formatDate(respondedAt)}`,
              ...(threadMessageCount > 0
                ? [`${threadMessageCount} ${threadMessageCount === 1 ? 'message' : 'messages'}`]
                : []),
            ],
          }))}
      />
    </>
  );
}
