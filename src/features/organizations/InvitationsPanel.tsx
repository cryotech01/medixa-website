'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { roleName } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { showApiErrors } from '@/lib/forms/api-errors';
import { email } from '@/lib/forms/fields';
import { z } from '@/lib/forms/zod';
import { api } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

import { useSentInvitations, useShowChanges } from './queries';
import { roleOptions } from './roles';

const schema = z.object({
  email,
  role: z.enum(['ORG_ADMIN', 'ORG_STAFF']),
  designation: z.string().trim().max(80, 'Use at most 80 characters'),
});

/** What the two refusals mean here; their general sentences would send people the wrong way. */
const refusals: Record<string, string> = {
  CONFLICT:
    'This person is already a member, or already has an invitation. To send a new one, cancel the old one first.',
  INVALID_STATE_TRANSITION: 'Too many invitations are waiting for an answer. Cancel one first.',
};

export function InvitationsPanel({ orgId }: { orgId: string }) {
  return (
    <Panel title="Invitations" lead="We email a link. Only the person with that email address can use it.">
      <InviteForm orgId={orgId} />
      <SentList orgId={orgId} />
    </Panel>
  );
}

function InviteForm({ orgId }: { orgId: string }) {
  const show = useShowChanges(orgId);
  const session = useSession();
  const [problem, setProblem] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', role: 'ORG_STAFF' as const, designation: '' },
  });
  const { errors } = formState;
  const submit = handleSubmit(async ({ designation, ...values }) => {
    setProblem(undefined);
    setSentTo(undefined);
    // The API refuses it too, but cannot say that it is their own.
    if (session.status === 'signedIn' && values.email.toLowerCase() === session.user.email) {
      const message = 'This is your own email address. You are already a member of this organization.';
      return setError('email', { message }, { shouldFocus: true });
    }
    try {
      await call(
        api.POST('/api/v1/organizations/{orgId}/invitations', {
          params: { path: { orgId } },
          body: { ...values, ...(designation ? { designation } : {}) },
        }),
      );
      reset();
      setSentTo(values.email);
      void show.team();
    } catch (error) {
      const refusal = error instanceof ApiError ? refusals[error.code] : undefined;
      setProblem(
        refusal ?? showApiErrors(error, setError, { email: 'email', role: 'role', designation: 'designation' }),
      );
    }
  });
  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-xl space-y-5 px-5 py-5 sm:px-6">
      <Field
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register('email')}
      />
      <RadioGroup legend="Role" options={roleOptions} error={errors.role?.message} {...register('role')} />
      <Field
        label="Designation (optional)"
        hint="Only shown next to the name, like “Biomedical engineer”."
        autoComplete="off"
        error={errors.designation?.message}
        {...register('designation')}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      {sentTo ? (
        <Notice kind="success">
          <p>
            The invitation is on its way to <strong className="break-all">{sentTo}</strong>.
          </p>
          <p>
            Is the address right? If not, cancel the invitation below and send a new one. If the email does not arrive
            in a few minutes, look in the spam folder too.
          </p>
        </Notice>
      ) : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="Sending…">
        Send the invitation
      </Button>
    </form>
  );
}

function SentList({ orgId }: { orgId: string }) {
  const show = useShowChanges(orgId);
  const invitations = useSentInvitations(orgId);
  const cancel = useMutation({
    mutationFn: (invitationId: string) =>
      call(
        api.DELETE('/api/v1/organizations/{orgId}/invitations/{invitationId}', {
          params: { path: { orgId, invitationId } },
        }),
      ),
    // Also after a failure: the person may just have accepted it.
    onSettled: () => show.team(),
  });
  if (!invitations.data) {
    return (
      <div className="border-t border-divider">
        <ListState error={invitations.error} onRetry={invitations.refetch} />
      </div>
    );
  }
  return (
    <div className="border-t border-divider">
      <h3 className="px-5 pt-5 font-semibold sm:px-6">Waiting for an answer</h3>
      {cancel.error ? (
        <div className="px-5 pt-4 sm:px-6">
          <Notice kind="error">{errorMessage(cancel.error)}</Notice>
        </div>
      ) : null}
      {invitations.data.length === 0 ? (
        <p className="px-5 pb-5 pt-2 text-muted sm:px-6">No invitation is waiting.</p>
      ) : (
        <ul className="divide-y divide-divider">
          {invitations.data.map(({ id, email: address, role, designation, invitedBy, expiresAt }) => (
            <li key={id} className="space-y-3 px-5 py-4 sm:px-6">
              <div>
                <p className="break-all font-medium">{address}</p>
                <p className="break-words text-sm text-muted">
                  {[
                    roleName[role],
                    designation,
                    `invited by ${invitedBy.fullName}`,
                    `valid until ${formatDate(expiresAt)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <ConfirmButton
                question={`Cancel the invitation for ${address}?`}
                confirmLabel="Yes, cancel it"
                pending={cancel.isPending && cancel.variables === id}
                pendingLabel="One moment…"
                onConfirm={() => cancel.mutate(id)}
              >
                Cancel the invitation
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
