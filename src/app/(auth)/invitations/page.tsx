import type { Metadata } from 'next';

import { AcceptInvitation } from '@/features/invitations/AcceptInvitation';

export const metadata: Metadata = {
  title: 'Your invitation',
  description: 'Join a hospital or diagnostic centre on DOTMEDIXA.',
  // The address carries a token (design §2, C7); public/_headers says the same.
  referrer: 'no-referrer',
};

export default function Page() {
  return <AcceptInvitation />;
}
