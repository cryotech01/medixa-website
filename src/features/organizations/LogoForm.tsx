'use client';

import { useMutation } from '@tanstack/react-query';
import { Buildings } from '@phosphor-icons/react/dist/ssr';
import Image from 'next/image';
import { useState } from 'react';

import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { FilePicker } from '@/components/ui/FilePicker';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';

import { useShowChanges, type Organization } from './queries';

const MAX_MB = 5;

/** The logo. Kind and size are checked here for a quick answer only; the API decides. */
export function LogoForm({ organization, mayEdit }: { organization: Organization; mayEdit: boolean }) {
  const show = useShowChanges(organization.id);
  const [problem, setProblem] = useState<string>();
  const [failedUrl, setFailedUrl] = useState<string>();
  const at = { params: { path: { orgId: organization.id } } };
  const upload = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.set('file', file);
      return call(
        api.PUT('/api/v1/organizations/{orgId}/logo', { ...at, body: { file: '' }, bodySerializer: () => form }),
      );
    },
    onSuccess: ({ data }) => show.organization(data),
  });
  const remove = useMutation({
    mutationFn: () => call(api.DELETE('/api/v1/organizations/{orgId}/logo', at)),
    onSuccess: ({ data }) => show.organization(data),
  });

  const choose = (file: File) => {
    upload.reset();
    remove.reset();
    setProblem(undefined);
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setProblem('Choose a JPEG or PNG picture.');
    if (file.size > MAX_MB * 1024 * 1024) return setProblem(`Choose a picture of at most ${MAX_MB} MB.`);
    upload.mutate(file);
  };
  const error = upload.error ?? remove.error;
  const shown = problem ?? (error ? errorMessage(error) : undefined);
  const url = organization.logo?.thumbnailUrl;

  return (
    <div className="flex flex-wrap items-center gap-5 px-5 py-5 sm:px-6">
      <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-md border border-divider text-primary">
        {/* Links last 15 minutes: when one has expired, the drawing shows. */}
        {url && url !== failedUrl ? (
          <Image
            src={url}
            alt={`Logo of ${organization.name}`}
            width={96}
            height={96}
            unoptimized
            onError={() => setFailedUrl(url)}
            className="size-full object-contain"
          />
        ) : (
          <Buildings aria-hidden="true" size={40} />
        )}
      </span>
      {mayEdit ? (
        <div className="min-w-0 flex-1 basis-60 space-y-3">
          <div className="flex flex-wrap items-start gap-3">
            <FilePicker accept="image/jpeg,image/png" disabled={upload.isPending || remove.isPending} onPick={choose}>
              {upload.isPending ? 'Uploading…' : organization.logo ? 'Change the logo' : 'Add a logo'}
            </FilePicker>
            {organization.logo ? (
              <ConfirmButton
                question="Remove the logo?"
                confirmLabel="Remove it"
                pending={remove.isPending}
                pendingLabel="Removing…"
                onConfirm={() => remove.mutate()}
              >
                Remove
              </ConfirmButton>
            ) : null}
          </div>
          {shown ? <Notice kind="error">{shown}</Notice> : null}
        </div>
      ) : null}
    </div>
  );
}
