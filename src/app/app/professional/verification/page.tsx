import type { Metadata } from 'next';

import { VerificationPage } from '@/features/professional/VerificationPage';

export const metadata: Metadata = {
  title: 'Verification',
  description: 'Send your documents and see the result.',
};

export default function Page() {
  return <VerificationPage />;
}
