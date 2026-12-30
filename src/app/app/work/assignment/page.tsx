import type { Metadata } from 'next';

import { AssignmentPage } from '@/features/work/AssignmentPage';

export const metadata: Metadata = {
  title: 'Assignment',
  description: 'A job you were chosen for, and what comes next.',
};

export default function Page() {
  return <AssignmentPage />;
}
