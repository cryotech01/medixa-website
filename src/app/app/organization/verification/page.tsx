import type { Metadata } from 'next';

import { VerificationPage } from '@/features/organizations/VerificationPage';

export const metadata: Metadata = {
  title: 'Organization verification',
  description: 'How far the verification of your organization is.',
};

export default function Page() {
  return <VerificationPage />;
}
