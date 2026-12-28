'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { OrganizationLayout } from '@/components/app/OrganizationLayout';
import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { TextArea } from '@/components/ui/TextArea';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

import { OrganizationStatus } from './OrganizationStatus';
import { useOrganization, useShowChanges, useVerification, type Verification } from './queries';

type Review = Verification['records'][number];

/** Our team verifies an organization by phone, without documents, before its first introduction (OD-05, OD-06). */
export function VerificationPage() {
  return (
    <OrganizationLayout
      title="Verification"
      lead="We verify every hospital and centre once, before the first introduction to an engineer."
    >
      {({ organization, permissions }) =>
        permissions.includes('org.verification.submit') ? (
          <Loaded key={organization.id} orgId={organization.id} />
        ) : (
          <Notice kind="info">Only the admins of an active organization see its verification.</Notice>
        )
      }
    </OrganizationLayout>
  );
}

function Loaded({ orgId }: { orgId: string }) {
  const { data, error, refetch } = useVerification(orgId);
  const status = data?.verificationStatus;

  // Sending the request takes its form away, so the focus moves to the status.
  const statusLine = useRef<HTMLParagraphElement>(null);
  const lastStatus = useRef(status);
  useEffect(() => {
    if (lastStatus.current && lastStatus.current !== status) statusLine.current?.focus();
    lastStatus.current = status;
  }, [status]);

  if (!data) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState error={error} onRetry={refetch} />
      </div>
    );
  }
  const open = data.records.find((record) => record.status === 'PENDING' || record.status === 'ESCALATED');
  const decided = data.records.filter(({ decision }) => decision);
  const mayAsk = data.verificationStatus === 'UNVERIFIED' || data.verificationStatus === 'REJECTED';
  return (
    <Panel title="Status">
      <div className="space-y-5 px-5 py-5 sm:px-6">
        <p ref={statusLine} tabIndex={-1} className="flex flex-wrap items-center gap-x-4 gap-y-1 outline-none">
          <OrganizationStatus status={data.verificationStatus} />
          {data.verificationStatus === 'VERIFIED' && data.verifiedAt ? (
            <span className="text-muted">since {formatDate(data.verifiedAt)}</span>
          ) : null}
        </p>
        {open ? <Waiting review={open} /> : null}
        {data.verificationStatus === 'REJECTED' && decided[0] ? (
          <div className="rounded-md border border-l-4 border-danger p-4">
            <p className="font-semibold">What our team wrote</p>
            <p className="mt-1 whitespace-pre-line break-words">{reasonOf(decided[0])}</p>
          </div>
        ) : null}
        {mayAsk ? <Request orgId={orgId} isAgain={data.verificationStatus === 'REJECTED'} /> : null}
        {decided.length > 0 ? <History reviews={decided} /> : null}
      </div>
    </Panel>
  );
}

const reasonOf = ({ revocation, decision }: Review) => revocation?.reason ?? decision?.reason;

function Waiting({ review }: { review: Review }) {
  const date = review.submittedAt ? ` on ${formatDate(review.submittedAt)}` : '';
  const beginning = {
    ORGANIZATION_REQUEST: `You asked us to verify the organization${date}.`,
    DETAILS_CHANGED: `The name or address changed${date}, so we verify the organization again.`,
    FIRST_JOB: `The check began with your first job${date}.`,
  }[review.trigger ?? 'ORGANIZATION_REQUEST'];
  return (
    <>
      <p>
        {beginning} Our team calls the publicly listed phone number of the organization. Please tell your reception.
      </p>
      {review.applicantNote ? (
        <div>
          <p className="text-sm text-muted">Your note</p>
          <p className="whitespace-pre-line break-words">{review.applicantNote}</p>
        </div>
      ) : null}
    </>
  );
}

function Request({ orgId, isAgain }: { orgId: string; isAgain: boolean }) {
  const show = useShowChanges(orgId);
  const { data: organization } = useOrganization(orgId);
  const [note, setNote] = useState('');
  const request = useMutation({
    mutationFn: () =>
      call(
        api.POST('/api/v1/organizations/{orgId}/verification-records', {
          params: { path: { orgId } },
          body: note.trim() ? { applicantNote: note.trim() } : {},
        }),
      ),
    onSuccess: () => show.verification(),
  });
  const hasNumber = organization?.registrationDetails.gstin ?? organization?.registrationDetails.registrationNumber;
  return (
    <>
      <div>
        <p className="font-medium">How it works</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-primary">
          <li>We compare the name, address and registration you entered.</li>
          <li>We call the publicly listed phone number, and ask whether you work there.</li>
          <li>You do not send any documents.</li>
        </ul>
      </div>
      {organization && !hasNumber ? (
        <Notice kind="info">
          <p>Add a GSTIN or a registration number first: our team needs one of them.</p>
          <Link href={`/app/organization?org=${orgId}`} className="text-link mt-1 inline-flex min-h-11 items-center">
            Open the details
          </Link>
        </Notice>
      ) : null}
      <TextArea
        label="Note for our team (optional)"
        hint={
          isAgain
            ? 'For example, what you corrected since the last time.'
            : 'For example, when to call and whom to ask for.'
        }
        maxLength={1000}
        rows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {request.error ? <Notice kind="error">{errorMessage(request.error)}</Notice> : null}
      <Button pending={request.isPending} pendingLabel="Sending…" onClick={() => request.mutate()}>
        {isAgain ? 'Ask again' : 'Ask to be verified'}
      </Button>
    </>
  );
}

function History({ reviews }: { reviews: Review[] }) {
  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">
        Earlier decisions ({reviews.length})
      </summary>
      <ul className="mt-2 divide-y divide-divider border-t border-divider">
        {reviews.map((review) => (
          <li key={review.id} className="py-3">
            <p className="font-medium">
              {review.decision?.outcome === 'APPROVED' ? 'Verified' : 'Not accepted'}
              {review.decision ? ` on ${formatDate(review.decision.decidedAt)}` : null}
              {review.revocation ? `, withdrawn on ${formatDate(review.revocation.revokedAt)}` : null}
            </p>
            <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">{reasonOf(review)}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
