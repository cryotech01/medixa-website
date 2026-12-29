'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { ReasonForm } from '@/components/app/ReasonForm';
import { Button, buttonClass } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import type { Membership } from '@/features/account/useContexts';
import { ownerQuery } from '@/features/jobs/queries';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

import { MachineForm } from './MachineForm';
import { MachinePhotos } from './MachinePhotos';
import { machineName, useMachine, useShowMachine, type Machine } from './queries';
import { ServiceHistory } from './ServiceHistory';

export function MachinePage() {
  const id = useSearchParams().get('id') ?? '';
  return (
    <OrganizationLayout title="Machine" lead="Its details, photos and service history.">
      {(membership) => (
        <>
          <Link
            href={`/app/equipment?org=${membership.organization.id}`}
            className="text-link inline-flex min-h-11 items-center"
          >
            All machines
          </Link>
          {/^[a-f0-9]{24}$/.test(id) ? (
            <Loaded key={id} id={id} membership={membership} />
          ) : (
            <Notice kind="info">This machine does not exist.</Notice>
          )}
        </>
      )}
    </OrganizationLayout>
  );
}

function Loaded({ id, membership }: { id: string; membership: Membership }) {
  const orgId = membership.organization.id;
  const { data: machine, error, refetch } = useMachine(orgId, id);
  const show = useShowMachine(orgId);
  const [editing, setEditing] = useState<Machine>();
  // A new object for every change, so that the same words twice are announced twice.
  const [done, setDone] = useState<{ message: string }>();
  // The form that was used is gone, so the focus moves to the message.
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  if (!machine) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  if (editing) {
    return (
      <Panel title={`Edit ${machineName(editing)}`}>
        <MachineForm
          orgId={orgId}
          machine={editing}
          onCancel={() => setEditing(undefined)}
          onSaved={(changed) => {
            show(changed);
            setEditing(undefined);
            setDone({ message: 'The machine is saved.' });
          }}
        />
      </Panel>
    );
  }
  const isActive = machine.status === 'ACTIVE';
  const mayEdit = isActive && membership.permissions.includes('equipment.manage');
  return (
    <>
      {done ? (
        <div ref={message} tabIndex={-1} className="outline-none">
          <Notice kind="success">{done.message}</Notice>
        </div>
      ) : null}
      {machine.decommission ? (
        <Notice kind="info">
          <p className="font-semibold">Out of use since {formatDate(machine.decommission.decommissionedAt)}.</p>
          <p>Reason: {machine.decommission.reason}</p>
        </Notice>
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title={machineName(machine)}>
          <Facts
            facts={[
              ['Kind of machine', machine.category.name],
              ['Brand', machine.brand?.name ?? machine.brandOther],
              ['Model', machine.model],
              ['Serial number', machine.serialNumber],
              ['Year of installation', machine.installationYear],
              ['Department', machine.department],
            ]}
          >
            <div className="px-5 py-3 sm:px-6">
              <dt className="text-sm text-muted">Last serviced through DOTMEDIXA</dt>
              <dd className={machine.lastServicedAt ? 'font-medium' : 'text-muted'}>
                {machine.lastServicedAt ? formatDate(machine.lastServicedAt) : 'Not yet'}
              </dd>
            </div>
          </Facts>
          {mayEdit ? (
            <div className="border-t border-divider px-5 py-5 sm:px-6">
              <Button
                variant="secondary"
                onClick={() => {
                  setDone(undefined);
                  setEditing(machine);
                }}
              >
                Edit the machine
              </Button>
            </div>
          ) : null}
        </Panel>
        <MachinePhotos orgId={orgId} machine={machine} mayEdit={mayEdit} />
      </div>
      {isActive && membership.permissions.includes('jobs.create') ? (
        <Link href={`/app/jobs/new?${ownerQuery(orgId)}&machine=${id}`} className={buttonClass()}>
          Post a job for this machine
        </Link>
      ) : null}
      <ServiceHistory orgId={orgId} equipmentId={id} />
      {isActive && membership.permissions.includes('equipment.decommission') ? (
        <Decommission
          orgId={orgId}
          machine={machine}
          onDone={() => setDone({ message: `${machineName(machine)} is out of use.` })}
        />
      ) : null}
    </>
  );
}

function Decommission({ orgId, machine, onDone }: { orgId: string; machine: Machine; onDone: () => void }) {
  const show = useShowMachine(orgId);
  const [open, setOpen] = useState(false);
  const decommission = useMutation({
    mutationFn: (reason: string) =>
      call(
        api.POST('/api/v1/organizations/{orgId}/equipment/{equipmentId}/decommission', {
          params: { path: { orgId, equipmentId: machine.id } },
          body: { reason },
        }),
      ),
    onSuccess: ({ data }) => {
      show(data);
      onDone();
    },
  });
  return (
    <Panel title="Take it out of use">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>For a machine you no longer have or use. It stays in the register with its history.</p>
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Cancel' : 'Take it out of use'}
        </Button>
        {open ? (
          <div className="message-in max-w-xl space-y-4">
            {decommission.error ? <Notice kind="error">{errorMessage(decommission.error)}</Notice> : null}
            <ReasonForm
              explanation="This cannot be undone. Afterwards the machine and its photos cannot be changed."
              label="Yes, take it out of use"
              pending={decommission.isPending}
              onSend={(reason) => decommission.mutate(reason)}
            />
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
