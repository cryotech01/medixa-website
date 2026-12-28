import { StatusLabel, type StatusLook } from '@/components/ui/StatusLabel';

import type { Profile } from './queries';

type Status = Profile['identityVerification']['status'];

const words: Record<Status, { text: string; look: StatusLook }> = {
  NOT_SUBMITTED: { text: 'Not sent yet', look: 'none' },
  PENDING: { text: 'Being checked', look: 'waiting' },
  VERIFIED: { text: 'Verified', look: 'good' },
  REJECTED: { text: 'Not accepted', look: 'problem' },
  REVOKED: { text: 'Withdrawn by our team', look: 'problem' },
  EXPIRED: { text: 'Expired', look: 'problem' },
};

/** A verification status of the person or of one kind of work. */
export function StatusText({ status }: { status: Status }) {
  return <StatusLabel look={words[status].look}>{words[status].text}</StatusLabel>;
}
