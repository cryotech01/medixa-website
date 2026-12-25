import type { Metadata } from 'next';

import { LoginFlow } from '@/features/auth/LoginFlow';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your DOTMEDIXA account.',
};

export default function Page() {
  return <LoginFlow />;
}
