import { StatusLabel, type StatusLook } from '@/components/ui/StatusLabel';

import type { Organization } from './queries';

type Status = Organization['verificationStatus'];

const words: Record<Status, { text: string; look: StatusLook }> = {
  UNVERIFIED: { text: 'Not verified yet', look: 'none' },
  PENDING: { text: 'Being checked', look: 'waiting' },
  // Who checks it inside our team does not matter to the organization.
  ESCALATED: { text: 'Being checked', look: 'waiting' },
  VERIFIED: { text: 'Verified', look: 'good' },
  REJECTED: { text: 'Not accepted', look: 'problem' },
};

export function OrganizationStatus({ status }: { status: Status }) {
  return <StatusLabel look={words[status].look}>{words[status].text}</StatusLabel>;
}
