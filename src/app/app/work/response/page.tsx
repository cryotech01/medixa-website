import type { Metadata } from 'next';

import { MyResponsePage } from '@/features/work/MyResponsePage';

export const metadata: Metadata = {
  title: 'Your response',
  description: 'Your offer for a job, and the messages about it.',
};

export default function Page() {
  return <MyResponsePage />;
}
