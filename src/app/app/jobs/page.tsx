import type { Metadata } from 'next';

import { JobListPage } from '@/features/jobs/JobListPage';

export const metadata: Metadata = {
  title: 'Jobs',
  description: 'The jobs you posted, and how they stand.',
};

export default function Page() {
  return <JobListPage />;
}
