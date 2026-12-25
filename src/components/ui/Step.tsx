import type { ReactNode } from 'react';

import { StepHeading } from './StepHeading';
import { SuccessMark } from './SuccessMark';

/**
 * One step of a sign-in page: heading, red rule, lead, then the form or the links. Its parts rise in one after another
 * (`step-in`, UI brief §9). Give steps that replace each other a different `key`, so the new one moves in too.
 */
export function Step({
  title,
  lead,
  takeFocus = false,
  success = false,
  children,
}: {
  title: string;
  lead?: ReactNode;
  takeFocus?: boolean;
  success?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="step-in">
      {success ? <SuccessMark /> : null}
      <div>
        <StepHeading takeFocus={takeFocus}>{title}</StepHeading>
        <span aria-hidden="true" className="mt-5 block h-1 w-12 origin-left animate-draw rounded-full bg-accent" />
      </div>
      {lead ? <div className="mt-5 space-y-4 text-muted">{lead}</div> : null}
      {children}
    </div>
  );
}
