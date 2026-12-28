import { useMutation } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

import type { Workspace } from './workspaces';

/** Tells the API which workspace was opened. Only a memory for the next visit, so a failure is not worth a message. */
export function useRememberWorkspace() {
  const { mutate } = useMutation({
    mutationFn: (body: Workspace['choice']) => call(api.POST('/api/v1/me/active-context', { body })),
  });
  return (workspace: Workspace) => mutate(workspace.choice);
}
