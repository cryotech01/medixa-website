import type { Metadata } from 'next';

import { FeedPage } from '@/features/work/FeedPage';

export const metadata: Metadata = {
  title: 'Find work',
  description: 'Open jobs that fit your skills, machines and cities.',
};

export default function Page() {
  return <FeedPage />;
}
