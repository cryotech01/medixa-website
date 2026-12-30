'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { ReportPanel } from '@/components/app/ReportPanel';
import { capabilityName } from '@/features/professional/queries';
import { formatDate, formatDateTime } from '@/lib/format/dates';

import { quoteText } from './names';
import { responsePath, useAssignments, type Owner } from './queries';

/** The person who was chosen, and their report. The API sends the name and photo only after the introduction. */
export function AssignmentPanel({ owner, jobId }: { owner: Owner; jobId: string }) {
  const assignments = useAssignments(owner, jobId);
  if (!assignments.data) {
    return (
      <Panel title="Who you chose">
        <ListState error={assignments.error} onRetry={assignments.refetch} />
      </Panel>
    );
  }
  const current = assignments.data.find(({ status }) => status !== 'CANCELLED' && status !== 'NOT_TAKEN');
  if (!current) return null;
  const { response, professional, professionalName, professionalPhoto, connectedAt, completionReport } = current;
  const quote = response ? quoteText(response.quote) : undefined;
  return (
    <>
      <Panel title="Who you chose" lead={`Chosen on ${formatDate(current.selectedAt)}`}>
        {professionalName ? (
          <div className="flex items-center gap-4 border-b border-divider px-5 py-4 sm:px-6">
            {professionalPhoto ? (
              <Image
                src={professionalPhoto.thumbnailUrl}
                alt=""
                width={56}
                height={56}
                unoptimized
                className="size-14 shrink-0 rounded-full object-cover"
              />
            ) : null}
            <p className="min-w-0 break-words text-lg font-semibold">{professionalName}</p>
          </div>
        ) : null}
        <Facts
          facts={[
            ...(response ? ([['Works as', capabilityName[response.respondedAs]]] as const) : []),
            ...(quote ? ([['Charge', `${quote.amount}, ${quote.meaning}`]] as const) : []),
            ...(response ? ([['Available from', formatDateTime(response.availability.earliestAt)]] as const) : []),
            ...(professional
              ? ([
                  [
                    'Experience',
                    `${professional.experienceYears} ${professional.experienceYears === 1 ? 'year' : 'years'}`,
                  ],
                ] as const)
              : []),
            ...(connectedAt ? ([['Introduced on', formatDate(connectedAt)]] as const) : []),
          ]}
        />
        {response ? (
          <div className="border-t border-divider px-5 py-3 sm:px-6">
            <Link
              href={responsePath(owner, jobId, response.id)}
              className="text-link inline-flex min-h-11 items-center"
            >
              Read the messages
            </Link>
          </div>
        ) : null}
      </Panel>
      {completionReport ? <ReportPanel title="The engineer’s report" report={completionReport} /> : null}
    </>
  );
}
