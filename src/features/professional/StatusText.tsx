import { CheckCircle, Clock, MinusCircle, WarningCircle } from '@phosphor-icons/react/dist/ssr';

import type { Profile } from './queries';

type Status = Profile['identityVerification']['status'];

const words: Record<Status, { text: string; icon: typeof Clock; colour: string }> = {
  NOT_SUBMITTED: { text: 'Not sent yet', icon: MinusCircle, colour: 'text-muted' },
  PENDING: { text: 'Being checked', icon: Clock, colour: 'text-primary' },
  VERIFIED: { text: 'Verified', icon: CheckCircle, colour: 'text-success' },
  REJECTED: { text: 'Not accepted', icon: WarningCircle, colour: 'text-danger' },
  REVOKED: { text: 'Withdrawn by our team', icon: WarningCircle, colour: 'text-danger' },
  EXPIRED: { text: 'Expired', icon: WarningCircle, colour: 'text-danger' },
};

/** A verification status: icon, words and colour together. */
export function StatusText({ status }: { status: Status }) {
  const { text, icon: StatusIcon, colour } = words[status];
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${colour}`}>
      <StatusIcon aria-hidden="true" size={20} weight="bold" />
      {text}
    </span>
  );
}
