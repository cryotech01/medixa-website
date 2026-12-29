'use client';

import { fileForm, PhotoPanel } from '@/components/app/PhotoPanel';
import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

import { machineName, useShowMachine, type Machine } from './queries';

export function MachinePhotos({ orgId, machine, mayEdit }: { orgId: string; machine: Machine; mayEdit: boolean }) {
  const show = useShowMachine(orgId);
  const path = { orgId, equipmentId: machine.id };
  return (
    <PhotoPanel
      title="Photos"
      lead={mayEdit ? 'Up to 5, without patients or their data.' : undefined}
      photos={machine.photos}
      subject={machineName(machine)}
      mayEdit={mayEdit}
      onAdd={async (file) => {
        const answer = await call(
          api.POST('/api/v1/organizations/{orgId}/equipment/{equipmentId}/photos', {
            params: { path },
            body: { file: '' },
            bodySerializer: () => fileForm(file),
          }),
        );
        show(answer.data);
      }}
      onRemove={async (photoId) => {
        const answer = await call(
          api.DELETE('/api/v1/organizations/{orgId}/equipment/{equipmentId}/photos/{photoId}', {
            params: { path: { ...path, photoId } },
          }),
        );
        show(answer.data);
      }}
    />
  );
}
