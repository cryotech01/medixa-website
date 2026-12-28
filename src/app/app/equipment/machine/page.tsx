import type { Metadata } from 'next';

import { MachinePage } from '@/features/equipment/MachinePage';

export const metadata: Metadata = {
  title: 'Machine',
  description: 'The details, photos and service history of a machine.',
};

export default function Page() {
  return <MachinePage />;
}
