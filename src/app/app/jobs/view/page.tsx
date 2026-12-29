import type { Metadata } from 'next';

import { JobPage } from '@/features/jobs/JobPage';

export const metadata: Metadata = {
  title: 'Job',
  description: 'A job with its responses, photos and history.',
};

export default function Page() {
  return <JobPage />;
}
