import type { Metadata } from 'next';

import { NewOrganization } from '@/features/organizations/NewOrganization';

export const metadata: Metadata = {
  title: 'Add your hospital or centre',
  description: 'Add a hospital or diagnostic centre.',
};

export default function Page() {
  return <NewOrganization />;
}
