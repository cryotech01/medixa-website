import type { StatusLook } from '@/components/ui/StatusLabel';
import { formatMoney } from '@/lib/format/money';

import type { Job, Quote } from './queries';

export const statusName: Record<Job['status'], string> = {
  OPEN: 'Open',
  PROFESSIONAL_SELECTED: 'Engineer selected',
  IN_PROGRESS: 'In progress',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};
export const statusLook: Record<Job['status'], StatusLook> = {
  OPEN: 'waiting',
  PROFESSIONAL_SELECTED: 'waiting',
  IN_PROGRESS: 'waiting',
  CLOSED: 'good',
  CANCELLED: 'none',
  EXPIRED: 'none',
};
export const outcomeName = {
  YES: 'Resolved',
  PARTIALLY: 'Partly resolved',
  NO: 'Not resolved',
  UNCONFIRMED: 'Closed without an answer',
} as const;
export const urgencyName: Record<Job['urgency'], string> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  NORMAL: 'Normal',
  SCHEDULED: 'Scheduled',
};

/** The machine of a job, as it was when posted. */
export const equipmentName = ({ equipment }: { equipment: Pick<Job['equipment'], 'brandName' | 'model'> }) =>
  [equipment.brandName, equipment.model].filter(Boolean).join(' ');

/** The charge an engineer quoted, and what it stands for. */
export function quoteText({
  type,
  amountPaise,
  maxAmountPaise,
}: Pick<Quote, 'amountPaise' | 'maxAmountPaise'> & { type: string }): { amount: string; meaning: string } {
  const amount = formatMoney(amountPaise);
  if (type === 'FIXED') return { amount, meaning: 'for the whole job' };
  if (type === 'VISIT_CHARGE') return { amount, meaning: 'for the visit; further work is quoted later' };
  return { amount: maxAmountPaise ? `${amount} to ${formatMoney(maxAmountPaise)}` : amount, meaning: 'an estimate' };
}
