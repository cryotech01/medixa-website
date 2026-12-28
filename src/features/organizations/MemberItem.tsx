'use client';

import { useMutation } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { TextArea } from '@/components/ui/TextArea';
import { roleName } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

import { useShowChanges, type Member, type Role } from './queries';
import { roleOptions } from './roles';

type Action = 'edit' | 'suspend' | 'remove';
type Change = Partial<{ role: Role; designation: string; status: 'ACTIVE' | 'SUSPENDED'; reason: string }>;

const REASON_MIN_LENGTH = 5;

/** One member, with what an admin can do. People change only their own designation: the API refuses the rest. */
export function MemberItem({
  orgId,
  member,
  mayManage,
  onDone,
}: {
  orgId: string;
  member: Member;
  mayManage: boolean;
  onDone: (message: string) => void;
}) {
  const show = useShowChanges(orgId);
  const [open, setOpen] = useState<Action>();
  const path = { orgId, memberId: member.id };

  const finish = async (message: string) => {
    // The member stays pending until the list is new: a second change needs its new version.
    await show.team();
    setOpen(undefined);
    onDone(message);
  };
  const update = useMutation({
    mutationFn: ({ change }: { change: Change; message: string }) =>
      call(
        api.PATCH('/api/v1/organizations/{orgId}/members/{memberId}', {
          params: { path },
          body: { ...change, version: member.version },
        }),
      ),
    onSuccess: (_, { message }) => finish(message),
  });
  const remove = useMutation({
    mutationFn: (reason: string) =>
      call(api.POST('/api/v1/organizations/{orgId}/members/{memberId}/revoke', { params: { path }, body: { reason } })),
    onSuccess: () => finish(`${member.fullName} is removed.`),
  });
  const pending = update.isPending || remove.isPending;
  const error = update.error ?? remove.error;

  const toggle = (action: Action, label: string) => (
    <button
      type="button"
      aria-expanded={open === action}
      onClick={() => {
        update.reset();
        remove.reset();
        setOpen(open === action ? undefined : action);
      }}
      className="text-link min-h-11"
    >
      {label}
      <span className="sr-only"> {member.fullName}</span>
    </button>
  );

  let form: ReactNode = null;
  if (open === 'edit') {
    form = (
      <EditForm
        member={member}
        pending={pending}
        onSave={(change) => update.mutate({ change, message: `The details of ${member.fullName} are saved.` })}
      />
    );
  } else if (open === 'suspend') {
    form = (
      <ReasonForm
        explanation="They cannot open this organization until an admin lets them in again."
        label="Suspend"
        pending={pending}
        onSend={(reason) =>
          update.mutate({ change: { status: 'SUSPENDED', reason }, message: `${member.fullName} is suspended.` })
        }
      />
    );
  } else if (open === 'remove') {
    form = (
      <ReasonForm
        explanation="They lose access to this organization. To work here again, they need a new invitation."
        label="Remove"
        pending={pending}
        onSend={(reason) => remove.mutate(reason)}
      />
    );
  }

  return (
    <li className="space-y-3 px-5 py-4 sm:px-6">
      <div>
        <p className="break-words font-semibold">
          {member.fullName}
          {member.isMe ? <span className="font-normal text-muted"> (you)</span> : null}
        </p>
        <p className="break-words text-sm text-muted">
          {[roleName[member.role], member.designation, member.medixaId, `since ${formatDate(member.joinedAt)}`]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {member.status === 'SUSPENDED' ? <p className="text-sm font-semibold text-danger">Suspended</p> : null}
      </div>
      {mayManage ? (
        <div className="flex flex-wrap gap-x-6">
          {toggle('edit', 'Change')}
          {member.isMe ? null : member.status === 'SUSPENDED' ? (
            <button
              type="button"
              aria-disabled={pending || undefined}
              onClick={() => {
                if (!pending) update.mutate({ change: { status: 'ACTIVE' }, message: `${member.fullName} is back.` });
              }}
              className="text-link min-h-11"
            >
              Let in again<span className="sr-only"> {member.fullName}</span>
            </button>
          ) : (
            toggle('suspend', 'Suspend')
          )}
          {member.isMe ? null : toggle('remove', 'Remove')}
        </div>
      ) : null}
      {error ? <Notice kind="error">{errorMessage(error)}</Notice> : null}
      {form ? <div className="message-in max-w-xl rounded-md border border-divider p-4 sm:p-5">{form}</div> : null}
    </li>
  );
}

function EditForm({ member, pending, onSave }: { member: Member; pending: boolean; onSave: (change: Change) => void }) {
  const [role, setRole] = useState(member.role);
  const [designation, setDesignation] = useState(member.designation ?? '');
  return (
    <form
      method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) onSave({ designation: designation.trim(), ...(member.isMe ? {} : { role }) });
      }}
    >
      {member.isMe ? null : (
        <RadioGroup
          legend="Role"
          name={`role-${member.id}`}
          options={roleOptions.map((option) => ({ ...option, checked: option.value === role }))}
          onChange={(event) => setRole(event.target.value as Role)}
        />
      )}
      <Field
        label="Designation (optional)"
        hint="Only shown next to the name, like “Biomedical engineer”."
        maxLength={80}
        autoComplete="off"
        value={designation}
        onChange={(event) => setDesignation(event.target.value)}
      />
      <Button type="submit" pending={pending} pendingLabel="Saving…">
        Save
      </Button>
    </form>
  );
}

/** The API asks for a reason, and keeps it. */
function ReasonForm({
  explanation,
  label,
  pending,
  onSend,
}: {
  explanation: string;
  label: string;
  pending: boolean;
  onSend: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string>();
  return (
    <form
      method="post"
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const text = reason.trim();
        if (text.length < REASON_MIN_LENGTH) return setProblem('Write a short reason');
        setProblem(undefined);
        onSend(text);
      }}
    >
      <p>{explanation}</p>
      <TextArea
        label="Reason"
        hint="Kept for our records."
        rows={2}
        maxLength={500}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={problem}
      />
      <Button type="submit" variant="danger" pending={pending} pendingLabel="One moment…">
        {label}
      </Button>
    </form>
  );
}
