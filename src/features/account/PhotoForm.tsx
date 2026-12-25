'use client';

import { useId, useState } from 'react';

import { buttonClass } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api, updateUser, type User } from '@/lib/session/session';

import { Avatar } from './Avatar';

const MAX_MB = 5;

/** The profile photo. Type and size are checked here for a quick answer only; the API decides. */
export function PhotoForm({ user }: { user: User }) {
  const id = useId();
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
          <div>
            <input
              id={id}
              type="file"
              accept="image/jpeg,image/png"
              className="peer sr-only"
              disabled={pending !== undefined}
              onChange={(event) => {
                const file = event.target.files?.[0];
                // So that choosing the same file again counts as a change.
                event.target.value = '';
                if (file) upload(file);
              }}
            />
            <label
              htmlFor={id}
              className={`${buttonClass('secondary')} cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus peer-disabled:cursor-progress`}
            >
              {pending === 'upload' ? 'Uploading…' : user.photo ? 'Change the photo' : 'Add a photo'}
            </label>
          </div>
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
