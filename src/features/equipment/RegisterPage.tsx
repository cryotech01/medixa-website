'use client';

import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { Button, buttonClass } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import type { Membership } from '@/features/account/useContexts';
import { useCatalog } from '@/lib/api/catalog';
import { formatDate } from '@/lib/format/dates';

import { machineName, machinePath, useRegister, type MachineRow } from './queries';

const statuses: { value: MachineRow['status']; label: string }[] = [
  { value: 'ACTIVE', label: 'In use' },
  { value: 'DECOMMISSIONED', label: 'Out of use' },
];

export function RegisterPage() {
  return (
    <OrganizationLayout title="Equipment" lead="The imaging machines of your hospital or centre, and their service.">
      {(membership) => <Register key={membership.organization.id} membership={membership} />}
    </OrganizationLayout>
  );
}

function Register({ membership }: { membership: Membership }) {
  const orgId = membership.organization.id;
  const [status, setStatus] = useState<MachineRow['status']>('ACTIVE');
  const [categoryId, setCategoryId] = useState('');
  const catalog = useCatalog();
  const list = useRegister(orgId, status, categoryId);
  const machines = list.data?.pages.flatMap((page) => page.data) ?? [];
  return (
    <>
      {membership.permissions.includes('equipment.manage') ? (
        <Link href={`/app/equipment/new?org=${orgId}`} className={buttonClass()}>
          Add a machine
        </Link>
      ) : null}
      <div className="grid gap-4 sm:max-w-xl sm:grid-cols-2">
        <Select
          label="Show"
          options={statuses}
          value={status}
          onChange={(event) => setStatus(event.target.value as MachineRow['status'])}
        />
        <Select
          label="Kind of machine"
          options={[{ value: '', label: 'All kinds' }, ...(catalog.data?.categories ?? [])]}
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        />
      </div>
      <Panel title="Machines">
        {!list.data ? (
          <ListState error={list.error} onRetry={list.refetch} />
        ) : machines.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-lg font-semibold">
              {status === 'ACTIVE' && !categoryId ? 'No machines yet' : 'No machine fits this choice'}
            </p>
            <p className="mt-2 text-muted">
              {status === 'ACTIVE' && !categoryId
                ? 'Machines you add appear here, with their photos and service history.'
                : 'Choose something else above.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-divider">
            {machines.map((machine) => (
              <li key={machine.id}>
                <Link
                  href={machinePath(orgId, machine.id)}
                  className="flex min-h-16 items-center gap-4 px-5 py-4 transition-colors duration-(--duration-fast) hover:bg-surface-alt sm:px-6"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold">{machineName(machine)}</span>
                    <span className="block break-words text-sm text-muted">
                      {[
                        machine.category.name,
                        machine.department,
                        machine.serialNumber ? `serial number ${machine.serialNumber}` : null,
                        machine.lastServicedAt ? `last serviced ${formatDate(machine.lastServicedAt)}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                  <CaretRight aria-hidden="true" size={20} className="shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {list.hasNextPage ? (
        <Button
          variant="secondary"
          pending={list.isFetchingNextPage}
          pendingLabel="Loading…"
          onClick={() => void list.fetchNextPage()}
        >
          Show more
        </Button>
      ) : null}
    </>
  );
}
