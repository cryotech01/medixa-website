import type { Metadata } from 'next';

import { AssignmentsPage } from '@/features/work/AssignmentsPage';

export const metadata: Metadata = {
  title: 'Your assignments',
  description: 'The jobs you were chosen for.',
};

export default function Page() {
  return <AssignmentsPage />;
}
