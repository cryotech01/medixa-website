import type { Metadata } from 'next';

import { MyResponsesPage } from '@/features/work/MyResponsesPage';

export const metadata: Metadata = {
  title: 'Your responses',
  description: 'The jobs you answered, and what became of them.',
};

export default function Page() {
  return <MyResponsesPage />;
}
