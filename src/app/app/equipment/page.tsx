import type { Metadata } from 'next';

import { RegisterPage } from '@/features/equipment/RegisterPage';

export const metadata: Metadata = {
  title: 'Equipment',
  description: 'The machines of your hospital or centre.',
};

export default function Page() {
  return <RegisterPage />;
}
