import type { Metadata } from 'next';

import { FeedJobPage } from '@/features/work/FeedJobPage';

export const metadata: Metadata = {
  title: 'Job',
  description: 'An open job, and your response to it.',
};

export default function Page() {
  return <FeedJobPage />;
}
