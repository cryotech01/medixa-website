import type { Metadata } from 'next';

import { OrganizationPage } from '@/features/organizations/OrganizationPage';

export const metadata: Metadata = {
  title: 'Organization',
  description: 'The name, address and logo of your hospital or centre.',
};

export default function Page() {
  return <OrganizationPage />;
}
