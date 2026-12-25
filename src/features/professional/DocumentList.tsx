'use client';

import { useMutation } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

import type { VerificationRecord } from './queries';

export type RecordDocument = VerificationRecord['documents'][number];

function size(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Uploaded documents, each with a link to open it. */
export function DocumentList({
  record,
  documents = record.documents,
  action,
}: {
  record: VerificationRecord;
  documents?: RecordDocument[];
  action?: (document: RecordDocument) => ReactNode;
}) {
  // Links work for one minute, so each click asks for a new one. The storage sends the file as a download, so this page
  // stays open.
  const open = useMutation({
    mutationFn: (docIndex: number) =>
      call(
        api.GET('/api/v1/professional/verification-records/{recordId}/documents/{docIndex}/download', {
          params: { path: { recordId: record.id, docIndex } },
        }),
      ),
    onSuccess: ({ data }) => window.location.assign(data.url),
  });
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-divider rounded-md border border-divider">
        {documents.map((document) => (
          <li key={document.index} className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-3">
            <div className="min-w-0">
              <p className="break-all font-medium">{document.originalFileName}</p>
              <p className="text-sm text-muted">
                {document.documentType.name} · {size(document.sizeBytes)}
                {document.expiresOn
                  ? ` · valid until ${formatDate(document.expiresOn)}`
                  : document.documentType.hasExpiry
                    ? ' · no end date given'
                    : null}
              </p>
              {document.scanStatus === 'PENDING' ? (
                <p className="text-sm text-muted">Waiting for the virus check</p>
              ) : null}
              {document.scanStatus === 'INFECTED' ? (
                <p className="text-sm font-medium text-danger">
                  The virus check refused this file. Remove it and upload a clean copy.
                </p>
              ) : null}
            </div>
            <div className="flex gap-5">
              {document.scanStatus === 'CLEAN' ? (
                <button type="button" onClick={() => open.mutate(document.index)} className="text-link min-h-11">
                  Download<span className="sr-only"> {document.originalFileName}</span>
                </button>
              ) : null}
              {action?.(document)}
            </div>
          </li>
        ))}
      </ul>
      {open.error ? <Notice kind="error">{errorMessage(open.error)}</Notice> : null}
    </div>
  );
}
