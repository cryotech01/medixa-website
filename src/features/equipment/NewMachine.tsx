'use client';

import { useRouter } from 'next/navigation';

import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { Notice } from '@/components/ui/Notice';

import { MachineForm } from './MachineForm';
import { machinePath, useShowMachine } from './queries';

export function NewMachine() {
  return (
    <OrganizationLayout title="Add a machine" lead="You can add photos in the next step.">
      {({ organization, permissions }) =>
        permissions.includes('equipment.manage') ? (
          <AddForm key={organization.id} orgId={organization.id} />
        ) : (
          <Notice kind="info">You cannot add machines to this organization at the moment.</Notice>
        )
      }
    </OrganizationLayout>
  );
}

function AddForm({ orgId }: { orgId: string }) {
  const router = useRouter();
  const show = useShowMachine(orgId);
  return (
    <Panel title="About the machine">
      <MachineForm
        orgId={orgId}
        onCancel={() => router.push(`/app/equipment?org=${orgId}`)}
        onSaved={(machine) => {
          show(machine);
          router.push(machinePath(orgId, machine.id));
        }}
      />
    </Panel>
  );
}
