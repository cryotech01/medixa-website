import type { Metadata } from 'next';

import { RegisterForm } from '@/features/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Create your account',
  description: 'Create a DOTMEDIXA account for your hospital, centre or engineering work.',
};

export default function Page() {
  return <RegisterForm />;
}
