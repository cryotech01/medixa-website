import type { paths } from '@/lib/api/schema';
import { formatDate } from '@/lib/format/dates';

import { Facts } from './Facts';
import { Panel } from './Panel';

export type Report = NonNullable<
  paths['/api/v1/professional/assignments/{assignmentId}']['get']['responses'][200]['content']['application/json']['data']['completionReport']
>;

/** What the engineer reported after the work. Both sides read the same. */
export function ReportPanel({ title, report }: { title: string; report: Report }) {
  return (
    <Panel title={title} lead={`Sent on ${formatDate(report.at)}`}>
      <Facts
        facts={[
          ['Is the work done?', report.workCompleted ? 'Yes' : 'No'],
          [
            'Spare parts needed',
            report.sparePartNeeded
              ? report.parts
                  .map(
                    ({ quantity, description, partNumber }) =>
                      `${quantity} × ${description}${partNumber ? ` (part number ${partNumber})` : ''}`,
                  )
                  .join('\n')
              : 'None',
          ],
          ...(report.notes ? ([['Notes', report.notes]] as const) : []),
        ]}
      />
    </Panel>
  );
}
