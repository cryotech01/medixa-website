'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format/dates';
import { api, signOutEverywhere } from '@/lib/session/session';

/** Where the account is signed in. A device that is signed out can finish what it is doing for up to 10 minutes. */
export function DevicesPanel() {
  const client = useQueryClient();
  const devices = useQuery({
    queryKey: ['devices'],
    queryFn: () => call(api.GET('/api/v1/auth/sessions')).then((answer) => answer.data),
  });
  const revoke = useMutation({
    mutationFn: (sessionId: string) =>
      call(api.DELETE('/api/v1/auth/sessions/{sessionId}', { params: { path: { sessionId } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['devices'] }),
  });
  const leave = useMutation({ mutationFn: signOutEverywhere });
  const problem = revoke.error ?? leave.error;

  return (
    <Panel
      title="Signed-in devices"
      lead="If you do not know a device, sign it out and change your password. Signing a device out can take up to 10 minutes."
    >
      {problem ? (
        <div className="px-5 pt-5 sm:px-6">
          <Notice kind="error">{errorMessage(problem)}</Notice>
        </div>
      ) : null}
      {!devices.data ? (
        <ListState error={devices.error} onRetry={devices.refetch} />
      ) : (
        <ul className="divide-y divide-divider">
          {devices.data.map((device) => (
            <li key={device.id} className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="break-words font-medium">
                  {device.device}
                  {device.client === 'ADMIN' ? ' (admin app)' : null}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Last used {formatDateTime(device.lastRefreshedAt)}
                  {device.ip ? ` · ${device.ip}` : null}
                </p>
              </div>
              {device.current ? (
                <span className="shrink-0 text-sm font-semibold text-success">This device</span>
              ) : (
                <button
                  type="button"
                  aria-disabled={revoke.isPending || undefined}
                  onClick={() => {
                    if (!revoke.isPending) revoke.mutate(device.id);
                  }}
                  className="text-link min-h-11 shrink-0"
                >
                  {revoke.isPending && revoke.variables === device.id ? 'Signing out…' : 'Sign out'}
                  <span className="sr-only"> {device.device}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-divider px-5 py-5 sm:px-6">
        <ConfirmButton
          question="Sign out every device, this one too?"
          confirmLabel="Sign out everywhere"
          pending={leave.isPending}
          pendingLabel="Signing out…"
          onConfirm={() => leave.mutate()}
        >
          Sign out everywhere
        </ConfirmButton>
      </div>
    </Panel>
  );
}
