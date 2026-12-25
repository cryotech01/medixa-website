'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field } from '@/components/ui/Field';
import { FilePicker } from '@/components/ui/FilePicker';
import { Notice } from '@/components/ui/Notice';
import { TextArea } from '@/components/ui/TextArea';
import { call } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';

import { DocumentList } from './DocumentList';
import { useShowChanges, type DocumentType, type VerificationRecord } from './queries';

const MAX_MB = 5;
const MAX_DOCUMENTS = 10;
const mimeTypes = { PDF: 'application/pdf', JPEG: 'image/jpeg', PNG: 'image/png' } as const;

/** The API's own sentences about each problem, or one for the whole answer. */
function problems(error: Error): string[] {
  return error instanceof ApiError && error.details.length > 0
    ? error.details.map(({ message }) => message)
    : [errorMessage(error)];
}

/** Collects the documents of a request. Nothing is checked by our team before it is sent. */
export function DraftForm({
  record,
  documentTypes,
  isCorrection,
}: {
  record: VerificationRecord;
  documentTypes: DocumentType[];
  isCorrection: boolean;
}) {
  const show = useShowChanges();
  const [note, setNote] = useState('');
  const path = { recordId: record.id };
  const onSuccess = ({ data }: { data: VerificationRecord }) => show.record(data);

  const remove = useMutation({
    mutationFn: (docIndex: number) =>
      call(
        api.DELETE('/api/v1/professional/verification-records/{recordId}/documents/{docIndex}', {
          params: { path: { ...path, docIndex } },
        }),
      ),
    onSuccess,
  });
  const submit = useMutation({
    mutationFn: () =>
      call(
        api.POST('/api/v1/professional/verification-records/{recordId}/submit', {
          params: { path },
          body: note.trim() ? { applicantNote: note.trim() } : {},
        }),
      ),
    onSuccess,
  });
  const discard = useMutation({
    mutationFn: () =>
      call(api.POST('/api/v1/professional/verification-records/{recordId}/withdraw', { params: { path } })),
    onSuccess,
  });
  const error = submit.error ?? remove.error ?? discard.error;
  // A document whose type is not asked for any more has to be removed, so it stays visible.
  const others = record.documents.filter(
    (document) => !documentTypes.some(({ key }) => key === document.documentType.key),
  );
  const removeButton = ({ index, originalFileName }: { index: number; originalFileName: string }) => (
    <button
      type="button"
      aria-disabled={remove.isPending || undefined}
      onClick={() => {
        if (!remove.isPending) remove.mutate(index);
      }}
      className="text-link min-h-11"
    >
      Remove<span className="sr-only"> {originalFileName}</span>
    </button>
  );

  return (
    <div className="space-y-6">
      <p>Add your documents, then send them to our team. What you add is kept until then.</p>
      <ul className="space-y-6">
        {documentTypes.map((type) => {
          const uploaded = record.documents.filter(({ documentType }) => documentType.key === type.key);
          return (
            <li key={type.id} className="space-y-3 rounded-md border border-divider p-4 sm:p-5">
              <div>
                <h3 className="font-semibold">
                  {type.name}
                  <span className="font-normal text-muted">
                    {type.requirement === 'REQUIRED' ? ' (required)' : ' (optional)'}
                  </span>
                </h3>
                {type.description ? <p className="mt-1 text-sm text-muted">{type.description}</p> : null}
              </div>
              {uploaded.length > 0 ? <DocumentList record={record} documents={uploaded} action={removeButton} /> : null}
              {record.documents.length < MAX_DOCUMENTS ? (
                <Upload recordId={record.id} type={type} another={uploaded.length > 0} />
              ) : null}
            </li>
          );
        })}
      </ul>
      {others.length > 0 ? <DocumentList record={record} documents={others} action={removeButton} /> : null}
      <TextArea
        label="Note for our team (optional)"
        {...(isCorrection ? { hint: 'For example, what you corrected since the last time.' } : {})}
        maxLength={1000}
        rows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {error ? (
        <Notice kind="error">
          {problems(error).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </Notice>
      ) : null}
      <div className="flex flex-wrap items-start gap-3">
        <Button pending={submit.isPending} pendingLabel="Sending…" onClick={() => submit.mutate()}>
          Send to our team
        </Button>
        <ConfirmButton
          question="Cancel this request? To send one later, you add your documents again."
          confirmLabel="Yes, cancel it"
          pending={discard.isPending}
          pendingLabel="One moment…"
          onConfirm={() => discard.mutate()}
        >
          Cancel the request
        </ConfirmButton>
      </div>
    </div>
  );
}

/** Uploads one document as soon as it is chosen. Kind and size are checked here for a quick answer; the API decides. */
function Upload({ recordId, type, another }: { recordId: string; type: DocumentType; another: boolean }) {
  const show = useShowChanges();
  const [expiresOn, setExpiresOn] = useState('');
  const dateBox = useRef<HTMLInputElement>(null);
  const [expiryProblem, setExpiryProblem] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const upload = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      // The text comes first: the API reads the parts in order.
      form.set('documentType', type.key);
      if (type.hasExpiry && expiresOn) form.set('expiresOn', expiresOn);
      form.set('file', file);
      return call(
        api.POST('/api/v1/professional/verification-records/{recordId}/documents', {
          params: { path: { recordId } },
          body: { file: '', documentType: type.key },
          bodySerializer: () => form,
        }),
      );
    },
    onSuccess: ({ data }) => {
      setExpiresOn('');
      show.record(data);
    },
  });

  const choose = (file: File) => {
    upload.reset();
    setProblem(undefined);
    setExpiryProblem(undefined);
    // A half-typed date reads as empty; without this the file would go up without its date.
    if (dateBox.current?.validity.badInput) return setExpiryProblem('Complete the date, or clear it');
    if (!type.acceptedFormats.some((format) => mimeTypes[format] === file.type)) {
      return setProblem(`Choose a ${type.acceptedFormats.join(' or ')} file.`);
    }
    if (file.size > MAX_MB * 1024 * 1024) return setProblem(`Choose a file of at most ${MAX_MB} MB.`);
    upload.mutate(file);
  };
  const shown = problem ? [problem] : upload.error ? problems(upload.error) : [];

  return (
    <div className="space-y-3">
      {type.hasExpiry ? (
        <div className="max-w-xs">
          <Field
            ref={dateBox}
            label="Valid until (optional)"
            hint="Enter it before you choose the file. Leave it empty if the document has no end date."
            type="date"
            value={expiresOn}
            onChange={(event) => setExpiresOn(event.target.value)}
            error={expiryProblem}
          />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <FilePicker
          accept={type.acceptedFormats.map((format) => mimeTypes[format]).join(',')}
          disabled={upload.isPending}
          onPick={choose}
        >
          {upload.isPending ? 'Uploading…' : another ? 'Add another file' : 'Choose a file'}
          <span className="sr-only"> for {type.name}</span>
        </FilePicker>
        <span className="text-sm text-muted">
          {type.acceptedFormats.join(', ')}, at most {MAX_MB} MB
        </span>
      </div>
      {shown.length > 0 ? (
        <Notice kind="error">
          {shown.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </Notice>
      ) : null}
    </div>
  );
}
