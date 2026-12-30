import type { StatusLook } from '@/components/ui/StatusLabel';
import { quoteText } from '@/features/jobs/names';
import { capabilityName } from '@/features/professional/queries';
import { formatDateTime } from '@/lib/format/dates';

import type { Assignment, MyResponse } from './queries';

export const isId = (id: string | null): id is string => /^[a-f0-9]{24}$/.test(id ?? '');

export const responseStatus: Record<MyResponse['status'], { name: string; look: StatusLook; text: string }> = {
  SUBMITTED: {
    name: 'Sent',
    look: 'waiting',
    text: 'The requester compares the responses. We notify you when they write to you or choose you.',
  },
  SELECTED: {
    name: 'You were chosen',
    look: 'good',
    text: 'The next step is on the page of your assignment.',
  },
  WITHDRAWN: { name: 'Withdrawn', look: 'none', text: 'You took this response back.' },
  DECLINED: { name: 'Declined', look: 'none', text: 'You were chosen, and you declined.' },
  NOT_TAKEN: { name: 'Not taken', look: 'none', text: 'You were introduced, but the work did not go ahead.' },
  WON: { name: 'Completed', look: 'good', text: 'You were chosen, and the job is closed.' },
  NOT_SELECTED: {
    name: 'Not chosen',
    look: 'none',
    text: 'The job has ended, or the requester chose someone else.',
  },
  INVALIDATED: {
    name: 'No longer valid',
    look: 'problem',
    text: 'Your verification or your profile changed after you responded, so this response does not count any more.',
  },
};

export const assignmentStatus: Record<Assignment['status'], { name: string; look: StatusLook }> = {
  PENDING_INTRODUCTION: { name: 'Waiting for the introduction', look: 'waiting' },
  CONNECTED: { name: 'Introduced', look: 'good' },
  NOT_TAKEN: { name: 'Not taken', look: 'none' },
  COMPLETED: { name: 'Completed', look: 'good' },
  CANCELLED: { name: 'Cancelled', look: 'none' },
};

/** What the engineer offered, for a list of facts. */
export function offerFacts({
  respondedAs,
  quote,
  availability,
  message,
}: NonNullable<Assignment['response']>): (readonly [string, string])[] {
  const { amount, meaning } = quoteText(quote);
  return [
    ['Your charge', `${amount}, ${meaning}`],
    ...(quote.includes ? [['The charge includes', quote.includes] as const] : []),
    ['Available from', formatDateTime(availability.earliestAt)],
    ...(availability.note ? [['About the time', availability.note] as const] : []),
    ...(message ? [['Your message', message] as const] : []),
    ['You work as', capabilityName[respondedAs]],
  ];
}

/** The machine as an engineer reads it: "CT, GE HealthCare Optima CT660". */
export const machineText = ({
  equipment: { categoryCode, brandName, model },
}: {
  equipment: { categoryCode: string; brandName: string; model: string };
}) => `${categoryCode}, ${[brandName, model].filter(Boolean).join(' ')}`;
