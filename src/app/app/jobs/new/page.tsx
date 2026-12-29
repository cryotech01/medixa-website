import type { Metadata } from 'next';

import { NewJobPage } from '@/features/jobs/NewJobPage';

export const metadata: Metadata = {
  title: 'Post a job',
  description: 'Describe the work, so that verified engineers can respond.',
};

export default function Page() {
  return <NewJobPage />;
}
