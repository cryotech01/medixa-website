import { CheckCircle, Circle, RadioButton } from '@phosphor-icons/react/dist/ssr';
import clsx from 'clsx';

import type { Job } from './queries';

const steps = ['Posted', 'Engineer selected', 'Introduced', 'Closed'];
/** How many steps are done. A cancelled or expired job has left this path. */
const reached: Partial<Record<Job['status'], number>> = {
  OPEN: 1,
  PROFESSIONAL_SELECTED: 2,
  IN_PROGRESS: 3,
  CLOSED: 4,
};

/** Where the job is on its way from the fault to the finished work. */
export function JobProgress({ status }: { status: Job['status'] }) {
  const done = reached[status];
  if (done === undefined) return null;
  return (
    <ol aria-label="Progress" className="grid grid-cols-4 gap-2 sm:gap-3">
      {steps.map((step, index) => {
        const isDone = index < done;
        const isNext = index === done;
        const StepIcon = isDone ? CheckCircle : isNext ? RadioButton : Circle;
        return (
          <li
            key={step}
            className={clsx(
              'min-w-0 border-t-4 pt-2 text-xs font-semibold sm:text-sm',
              isDone ? 'border-primary text-ink' : 'border-divider text-muted',
            )}
          >
            <span className="flex flex-col gap-1 sm:flex-row sm:items-center">
              <StepIcon
                aria-hidden="true"
                size={20}
                weight={isDone ? 'fill' : 'regular'}
                className={clsx('shrink-0', (isDone || isNext) && 'text-primary')}
              />
              <span>
                {step}
                {isDone ? <span className="sr-only"> (done)</span> : null}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
