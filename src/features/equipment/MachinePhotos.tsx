'use client';

import { useMutation } from '@tanstack/react-query';
import Image from 'next/image';
import { useState } from 'react';

import { Panel } from '@/components/app/Panel';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { FilePicker } from '@/components/ui/FilePicker';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';

import { machineName, useShowMachine, type Machine } from './queries';

const MAX_MB = 5;
const MAX_PHOTOS = 5;

/** Up to five photos. Kind and size are checked here for a quick answer only; the API decides. */
export function MachinePhotos({ orgId, machine, mayEdit }: { orgId: string; machine: Machine; mayEdit: boolean }) {
  const show = useShowMachine(orgId);
  const [problem, setProblem] = useState<string>();
  const path = { orgId, equipmentId: machine.id };
  const upload = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.set('file', file);
      return call(
        api.POST('/api/v1/organizations/{orgId}/equipment/{equipmentId}/photos', {
          params: { path },
          body: { file: '' },
          bodySerializer: () => form,
        }),
      );
    },
    onSuccess: ({ data }) => show(data),
  });
  const remove = useMutation({
    mutationFn: (photoId: string) =>
      call(
        api.DELETE('/api/v1/organizations/{orgId}/equipment/{equipmentId}/photos/{photoId}', {
          params: { path: { ...path, photoId } },
        }),
      ),
    onSuccess: ({ data }) => show(data),
  });

  const choose = (file: File) => {
    upload.reset();
    remove.reset();
    setProblem(undefined);
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setProblem('Choose a JPEG or PNG photo.');
    if (file.size > MAX_MB * 1024 * 1024) return setProblem(`Choose a photo of at most ${MAX_MB} MB.`);
    upload.mutate(file);
  };
  const error = upload.error ?? remove.error;
  const detail = error instanceof ApiError ? error.details[0]?.message : undefined;
  const shown = problem ?? (error ? (detail ?? errorMessage(error)) : undefined);

  return (
    <Panel title="Photos" lead={mayEdit ? `Up to ${MAX_PHOTOS}, without patients or their data.` : undefined}>
      <div className="space-y-5 px-5 py-5 sm:px-6">
        {machine.photos.length === 0 ? <p className="text-muted">No photos yet.</p> : null}
        {machine.photos.length > 0 ? (
          <ul className="grid gap-5 min-[24rem]:grid-cols-2">
            {machine.photos.map((photo, index) => (
              <li key={photo.id} className="min-w-0 space-y-3">
                <a href={photo.url} target="_blank" rel="noopener noreferrer" className="block">
                  <Image
                    src={photo.thumbnailUrl}
                    alt={`Photo ${index + 1} of ${machineName(machine)}`}
                    width={photo.width}
                    height={photo.height}
                    unoptimized
                    className="aspect-4/3 w-full rounded-md border border-divider object-cover"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                {mayEdit ? (
                  <ConfirmButton
                    question={`Remove photo ${index + 1}?`}
                    confirmLabel="Remove it"
                    pending={remove.isPending && remove.variables === photo.id}
                    pendingLabel="Removing…"
                    onConfirm={() => remove.mutate(photo.id)}
                  >
                    {`Remove photo ${index + 1}`}
                  </ConfirmButton>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {mayEdit && machine.photos.length < MAX_PHOTOS ? (
          <FilePicker accept="image/jpeg,image/png" disabled={upload.isPending} onPick={choose}>
            {upload.isPending ? 'Uploading…' : machine.photos.length > 0 ? 'Add another photo' : 'Add a photo'}
          </FilePicker>
        ) : null}
        {shown ? <Notice kind="error">{shown}</Notice> : null}
      </div>
    </Panel>
  );
}
