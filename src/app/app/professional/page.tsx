import type { Metadata } from 'next';

import { ProfilePage } from '@/features/professional/ProfilePage';

export const metadata: Metadata = {
  title: 'Professional profile',
  description: 'Your work as a service engineer or technician.',
};

export default function Page() {
  return <ProfilePage />;
}
