'use client';

import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { cityName, organizationKind } from '@/features/account/useContexts';
import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

import { LogoForm } from './LogoForm';
import { OrganizationForm } from './OrganizationForm';
import { OrganizationLayout } from './OrganizationLayout';
import { OrganizationStatus } from './OrganizationStatus';
import { useOrganization, useShowChanges, type Membership, type Organization } from './queries';

export function OrganizationPage() {
  return (
    <OrganizationLayout title="Organization" lead="The name, address and logo of your hospital or centre.">
      {(membership) => <Loaded key={membership.organization.id} membership={membership} />}
    </OrganizationLayout>
  );
}

function Loaded({ membership }: { membership: Membership }) {
  const { data: organization, error, refetch } = useOrganization(membership.organization.id);
  const show = useShowChanges(membership.organization.id);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const mayEdit = membership.permissions.includes('org.update');
  if (!organization) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  if (editing) {
    return (
      <>
        {organization.verificationStatus === 'VERIFIED' ? (
          <Notice kind="info">If you change the name or the address, our team verifies the organization again.</Notice>
        ) : null}
        <Panel title="Edit the details">
          <OrganizationForm
            organization={organization}
            saveLabel="Save"
            onCancel={() => setEditing(false)}
            onSave={async (details) => {
              const { data } = await call(
                api.PATCH('/api/v1/organizations/{orgId}', {
                  params: { path: { orgId: organization.id } },
                  body: { ...details, version: organization.version },
                }),
              );
              show.organization(data);
              setEditing(false);
              setSaved(true);
            }}
          />
        </Panel>
      </>
    );
  }
  return (
    <>
      {saved ? <Notice kind="success">The details are saved.</Notice> : null}
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Details">
          <Details organization={organization} />
          {mayEdit ? (
            <div className="border-t border-divider px-5 py-5 sm:px-6">
              <Button
                variant="secondary"
                onClick={() => {
                  setSaved(false);
                  setEditing(true);
                }}
              >
                Edit the details
              </Button>
            </div>
          ) : null}
        </Panel>
        <Panel title="Logo">
          <LogoForm organization={organization} mayEdit={mayEdit} />
        </Panel>
      </div>
    </>
  );
}

function Details({ organization }: { organization: Organization }) {
  const { address, registrationDetails } = organization;
  const facts = [
    ['Name', organization.name],
    ['Kind', organizationKind[organization.type]],
    [
      'Address',
      [address.line1, address.line2, address.locality, `${cityName[address.city]} ${address.pincode}`, address.state]
        .filter(Boolean)
        .join('\n'),
    ],
    ['GSTIN', registrationDetails.gstin],
    ['Registration number', registrationDetails.registrationNumber],
  ] as const;
  return (
    <dl className="divide-y divide-divider">
      {facts.map(([name, value]) => (
        <div key={name} className="px-5 py-3 sm:px-6">
          <dt className="text-sm text-muted">{name}</dt>
          <dd className={value ? 'whitespace-pre-line break-words font-medium' : 'text-muted'}>
            {value || 'Not filled in'}
          </dd>
        </div>
      ))}
      <div className="px-5 py-3 sm:px-6">
        <dt className="text-sm text-muted">Verification</dt>
        <dd>
          <OrganizationStatus status={organization.verificationStatus} />
        </dd>
      </div>
    </dl>
  );
}
