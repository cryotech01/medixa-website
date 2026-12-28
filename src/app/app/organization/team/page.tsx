import type { Metadata } from 'next';

import { TeamPage } from '@/features/organizations/TeamPage';

export const metadata: Metadata = {
  title: 'Team',
  description: 'Who works in your organization.',
};

export default function Page() {
  return <TeamPage />;
}
