import type { Metadata } from 'next';

import { ResponsePage } from '@/features/jobs/ResponsePage';

export const metadata: Metadata = {
  title: 'Response',
  description: 'A response to your job, with the written messages.',
};

export default function Page() {
  return <ResponsePage />;
}
