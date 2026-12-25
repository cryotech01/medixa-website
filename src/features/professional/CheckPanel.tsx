'use client';

import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

import { DocumentList } from './DocumentList';
import { DraftForm } from './DraftForm';
import {
  useShowChanges,
  type CapabilityType,
  type DocumentType,
  type Profile,
  type VerificationRecord,
} from './queries';
import { StatusText } from './StatusText';

/** A verification can be renewed from this many days before it ends (OD-41); the API decides. */
const RENEWAL_DAYS = 30;

/** One thing that is verified, the identity or a capability: its status, and the request that is open for it. */
export function CheckPanel({
  title,
  capabilityType,
  state,
  mayChange,
  records,
  documentTypes,
}: {
  title: string;
  capabilityType: CapabilityType | null;
  state: Pick<Profile['identityVerification'], 'status' | 'verifiedUntil'>;
  mayChange: boolean;
  /** Newest first. */
  records: VerificationRecord[];
  documentTypes: DocumentType[];
}) {
  const [now] = useState(() => Date.now());
  const open = records.find(({ status }) => ['DRAFT', 'PENDING', 'ESCALATED'].includes(status));
  const decided = records.filter(({ status }) => ['APPROVED', 'REJECTED', 'REVOKED'].includes(status));

  // The buttons change with the request, so the focus moves to the status when that happens.
  const statusLine = useRef<HTMLParagraphElement>(null);
  const stage = `${open?.id} ${open?.status}`;
  const lastStage = useRef(stage);
  useEffect(() => {
    if (lastStage.current !== stage) statusLine.current?.focus();
    lastStage.current = stage;
  }, [stage]);

  const verifiedUntil = state.verifiedUntil ? new Date(state.verifiedUntil).getTime() : 0;
  const isVerified = state.status === 'VERIFIED' && verifiedUntil > now;
  const renewalOpens = verifiedUntil - RENEWAL_DAYS * 24 * 60 * 60 * 1000;

  let body: ReactNode = null;
  if (open?.status === 'DRAFT' && mayChange) {
    body = <DraftForm record={open} documentTypes={documentTypes} isCorrection={decided[0]?.status === 'REJECTED'} />;
  } else if (open && open.status !== 'DRAFT') {
    body = <Waiting record={open} mayChange={mayChange} />;
  } else if (!mayChange) {
    body = null;
  } else if (isVerified && renewalOpens > now) {
    body = (
      <p className="text-muted">
        You can renew it from {formatDate(new Date(renewalOpens).toISOString())}. We will remind you by email.
      </p>
    );
  } else {
    body = (
      <Start
        capabilityType={capabilityType}
        documentTypes={documentTypes}
        label={isVerified || state.status === 'EXPIRED' ? 'Renew it' : decided[0] ? 'Correct and send again' : 'Start'}
      />
    );
  }

  return (
    <Panel title={title}>
      <div className="space-y-5 px-5 py-5 sm:px-6">
        <p ref={statusLine} tabIndex={-1} className="flex flex-wrap items-center gap-x-4 gap-y-1 outline-none">
          <StatusText status={state.status === 'VERIFIED' && !isVerified ? 'EXPIRED' : state.status} />
          {isVerified ? <span className="text-muted">until {formatDate(state.verifiedUntil ?? '')}</span> : null}
        </p>
        {decided[0] && state.status !== 'VERIFIED' ? <Refusal record={decided[0]} /> : null}
        {body}
        {decided.length > 0 ? <History records={decided} /> : null}
      </div>
    </Panel>
  );
}

function Start({
  capabilityType,
  documentTypes,
  label,
}: {
  capabilityType: CapabilityType | null;
  documentTypes: DocumentType[];
  label: string;
}) {
  const show = useShowChanges();
  const start = useMutation({
    mutationFn: () =>
      call(
        api.POST('/api/v1/professional/verification-records', {
          body: capabilityType
            ? { subjectType: 'PROFESSIONAL_CAPABILITY', capabilityType }
            : { subjectType: 'PROFESSIONAL_IDENTITY' },
        }),
      ),
    onSuccess: ({ data }) => show.record(data),
  });
  if (documentTypes.length === 0) {
    return <p className="text-muted">Documents cannot be sent at the moment. Please try again later.</p>;
  }
  return (
    <>
      <div>
        <p className="font-medium">You will need:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-primary">
          {documentTypes.map(({ id, name, requirement }) => (
            <li key={id}>
              {name}
              {requirement === 'OPTIONAL' ? <span className="text-muted"> (optional)</span> : null}
            </li>
          ))}
        </ul>
      </div>
      {start.error ? <Notice kind="error">{errorMessage(start.error)}</Notice> : null}
      <Button pending={start.isPending} pendingLabel="One moment…" onClick={() => start.mutate()}>
        {label}
      </Button>
    </>
  );
}

function Waiting({ record, mayChange }: { record: VerificationRecord; mayChange: boolean }) {
  const show = useShowChanges();
  const withdraw = useMutation({
    mutationFn: () =>
      call(
        api.POST('/api/v1/professional/verification-records/{recordId}/withdraw', {
          params: { path: { recordId: record.id } },
        }),
      ),
    onSuccess: ({ data }) => show.record(data),
  });
  return (
    <>
      <p>
        {record.submittedAt ? `You sent your documents on ${formatDate(record.submittedAt)}. ` : null}
        Our team is checking them and will email you.
      </p>
      <DocumentList record={record} />
      {withdraw.error ? <Notice kind="error">{errorMessage(withdraw.error)}</Notice> : null}
      {mayChange ? (
        <ConfirmButton
          question="Take this request back? Our team will not check it, and you send your documents again."
          confirmLabel="Take it back"
          pending={withdraw.isPending}
          pendingLabel="One moment…"
          onConfirm={() => withdraw.mutate()}
        >
          Take the request back
        </ConfirmButton>
      ) : null}
    </>
  );
}

/** Why the last request was refused, or a verification was withdrawn. */
function Refusal({ record }: { record: VerificationRecord }) {
  const reason = record.revocation?.reason ?? (record.status === 'REJECTED' ? record.decision?.reason : undefined);
  if (!reason) return null;
  const findings = record.revocation ? [] : (record.decision?.documentFindings ?? []);
  return (
    <div className="rounded-md border border-l-4 border-danger p-4">
      <p className="font-semibold">What our team wrote</p>
      <p className="mt-1 whitespace-pre-line break-words">{reason}</p>
      {findings.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {findings.map(({ docIndex, finding }) => (
            <li key={docIndex} className="break-words">
              <span className="font-medium">{record.documents[docIndex]?.documentType.name ?? 'Document'}:</span>{' '}
              {finding}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function History({ records }: { records: VerificationRecord[] }) {
  return (
    <details>
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary">
        Earlier decisions ({records.length})
      </summary>
      <ul className="mt-2 divide-y divide-divider border-t border-divider">
        {records.map((record) => (
          <li key={record.id} className="py-3">
            <p className="font-medium">
              {record.decision?.outcome === 'APPROVED' ? 'Accepted' : 'Not accepted'}
              {record.decision ? ` on ${formatDate(record.decision.decidedAt)}` : null}
              {record.revocation ? `, withdrawn on ${formatDate(record.revocation.revokedAt)}` : null}
            </p>
            <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">
              {record.revocation?.reason ?? record.decision?.reason}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
