'use client';

import { useMutation } from '@tanstack/react-query';
import Image from 'next/image';
import { useState } from 'react';

import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { FilePicker } from '@/components/ui/FilePicker';
import { Notice } from '@/components/ui/Notice';
import { ApiError, errorMessage } from '@/lib/api/errors';

import { Panel } from './Panel';

const MAX_MB = 5;
const MAX_PHOTOS = 5;
const nothing = () => Promise.resolve();

/** Up to five photos of a machine or a fault. Kind and size are checked here for a quick answer only; the API decides. */
export function PhotoPanel({
  title,
  lead,
  photos,
  subject,
  mayEdit,
  onAdd = nothing,
  onRemove = nothing,
}: {
  title: string;
  lead?: string | undefined;
  photos: readonly { id: string; url: string; thumbnailUrl: string; width: number; height: number }[];
  /** What they show, for the text of each picture. */
  subject: string;
  mayEdit: boolean;
  /** Needed only with `mayEdit`. */
  onAdd?: (file: File) => Promise<unknown>;
  onRemove?: (photoId: string) => Promise<unknown>;
}) {
  const [problem, setProblem] = useState<string>();
  const upload = useMutation({ mutationFn: onAdd });
  const remove = useMutation({ mutationFn: onRemove });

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
    <Panel title={title} lead={lead}>
      <div className="space-y-5 px-5 py-5 sm:px-6">
        {photos.length === 0 ? <p className="text-muted">No photos yet.</p> : null}
        {photos.length > 0 ? (
          <ul className="grid gap-5 min-[24rem]:grid-cols-2">
            {photos.map((photo, index) => (
              <li key={photo.id} className="min-w-0 space-y-3">
                <a href={photo.url} target="_blank" rel="noopener noreferrer" className="block">
                  <Image
                    src={photo.thumbnailUrl}
                    alt={`Photo ${index + 1} of ${subject}`}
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
        {mayEdit && photos.length < MAX_PHOTOS ? (
          <FilePicker accept="image/jpeg,image/png" disabled={upload.isPending} onPick={choose}>
            {upload.isPending ? 'Uploading…' : photos.length > 0 ? 'Add another photo' : 'Add a photo'}
          </FilePicker>
        ) : null}
        {shown ? <Notice kind="error">{shown}</Notice> : null}
      </div>
    </Panel>
  );
}

/** One file, the way the API takes it. */
export function fileForm(file: File): FormData {
  const form = new FormData();
  form.set('file', file);
  return form;
}
