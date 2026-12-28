'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { PageBand } from '@/components/app/PageBand';
import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

import { OrganizationForm } from './OrganizationForm';
import type { Organization } from './queries';

interface Created {
  organization: Organization;
  possibleDuplicate: boolean;
}

/** Creates a hospital or diagnostic centre. The person who creates it becomes its first admin (BR-02). */
export function NewOrganization() {
  const session = useSession();
  const client = useQueryClient();
  const [created, setCreated] = useState<Created>();
  if (session.status !== 'signedIn') return null;

  return (
    <>
      <PageBand
        eyebrow="Organization"
        title={created ? 'Your organization is ready' : 'Add your hospital or centre'}
        lead="It is free. You become its admin, and can invite your colleagues."
      />
      <div className="container-page space-y-6 py-8 sm:py-12">
        {created ? (
          <NextSteps {...created} />
        ) : session.user.emailVerified ? (
          <Panel
            title="About the organization"
            lead="If a colleague has already added it, ask them to invite you instead."
          >
            <OrganizationForm
              saveLabel="Create the organization"
              // The only thing the API refuses this way when creating one (ORGANIZATION_RULES.maxMembershipsPerUser).
              refusals={{
                INVALID_STATE_TRANSITION:
                  'You can belong to at most 10 organizations. Leave one before you add another.',
              }}
              onSave={async (body) => {
                const { data } = await call(api.POST('/api/v1/organizations', { body }));
                void client.invalidateQueries({ queryKey: ['contexts'] });
                setCreated(data);
              }}
            />
          </Panel>
        ) : (
          <Notice kind="info">
            <p>Confirm your email address first. Then you can add your hospital or centre.</p>
            <DocumentLink href="/verify-email" className="text-link mt-1 inline-flex min-h-11 items-center">
              Send the link again
            </DocumentLink>
          </Notice>
        )}
      </div>
    </>
  );
}

function NextSteps({ organization, possibleDuplicate }: Created) {
  // The form is gone, so the focus moves to what replaced it.
  const start = useRef<HTMLDivElement>(null);
  useEffect(() => start.current?.focus(), []);
  const query = `?org=${organization.id}`;
  return (
    <div ref={start} tabIndex={-1} className="space-y-6 outline-none">
      <Notice kind="success">{organization.name} is created, and you are its admin.</Notice>
      {possibleDuplicate ? (
        <Notice kind="info">
          Another organization has the same name and PIN code. If a colleague added it, ask them to invite you, and
          write to support@dotmedixa.com about this one.
        </Notice>
      ) : null}
      <Panel title="What comes next">
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <p>Ask our team to verify it. We do that once, before the first introduction to an engineer.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/app/organization/verification${query}`} className={buttonClass()}>
              Go to verification
            </Link>
            <Link href={`/app/organization/team${query}`} className={buttonClass('secondary')}>
              Invite your colleagues
            </Link>
          </div>
        </div>
      </Panel>
    </div>
  );
}
