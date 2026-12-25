import type { Metadata } from 'next';

import { NotificationList } from '@/features/notifications/NotificationList';

export const metadata: Metadata = {
  title: 'Notifications',
  description: 'What happened on DOTMEDIXA that concerns you.',
};

export default function Page() {
  return <NotificationList />;
}
