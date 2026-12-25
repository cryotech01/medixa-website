'use client';

import { useState } from 'react';

import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { FilePicker } from '@/components/ui/FilePicker';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api, updateUser, type User } from '@/lib/session/session';

import { Avatar } from './Avatar';

const MAX_MB = 5;

/** The profile photo. Type and size are checked here for a quick answer only; the API decides. */
export function PhotoForm({ user }: { user: User }) {
  const [pending, setPending] = useState<'upload' | 'remove'>();
  const [problem, setProblem] = useState<string>();

  const run = async (kind: 'upload' | 'remove', request: () => Promise<{ data: User }>) => {
    setPending(kind);
    setProblem(undefined);
    try {
      updateUser((await request()).data);
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setPending(undefined);
    }
  };

  const upload = (file: File) => {
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setProblem('Choose a JPEG or PNG photo.');
    if (file.size > MAX_MB * 1024 * 1024) return setProblem(`Choose a photo of at most ${MAX_MB} MB.`);
    const form = new FormData();
    form.set('file', file);
    void run('upload', () => call(api.PUT('/api/v1/me/photo', { body: { file: '' }, bodySerializer: () => form })));
  };

  return (
    <div className="flex flex-wrap items-center gap-5 px-5 py-5 sm:px-6">
      <Avatar user={user} size="lg" />
      <div className="min-w-0 flex-1 basis-60 space-y-3">
        <p className="text-sm text-muted">
          Only you and our team see it. A hospital sees an engineer’s photo after we have introduced them.
        </p>
        <div className="flex flex-wrap items-start gap-3">
          <FilePicker accept="image/jpeg,image/png" disabled={pending !== undefined} onPick={upload}>
            {pending === 'upload' ? 'Uploading…' : user.photo ? 'Change the photo' : 'Add a photo'}
          </FilePicker>
          {user.photo ? (
            <ConfirmButton
              question="Remove your photo?"
              confirmLabel="Remove it"
              pending={pending === 'remove'}
              pendingLabel="Removing…"
              onConfirm={() => void run('remove', () => call(api.DELETE('/api/v1/me/photo')))}
            >
              Remove
            </ConfirmButton>
          ) : null}
        </div>
        {problem ? <Notice kind="error">{problem}</Notice> : null}
      </div>
    </div>
  );
}
