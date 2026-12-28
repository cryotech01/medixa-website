import type { Metadata } from 'next';

import { NewMachine } from '@/features/equipment/NewMachine';

export const metadata: Metadata = {
  title: 'Add a machine',
  description: 'Add a machine to the register.',
};

export default function Page() {
  return <NewMachine />;
}
