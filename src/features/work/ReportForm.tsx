'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { TextArea } from '@/components/ui/TextArea';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import type { NewReport } from './queries';

const MAX_PARTS = 5;
const yesNo = [
  { value: 'YES', label: 'Yes' },
  { value: 'NO', label: 'No' },
];
const answer = z.enum(['YES', 'NO'], { error: 'Choose an answer' });
const schema = z.object({
  workCompleted: answer,
  sparePartNeeded: answer,
  // Empty unless a part is needed: the answer above adds and removes them.
  parts: z.array(
    z.object({
      description: z.string().trim().min(1, 'Name the part').max(300, 'Use at most 300 characters'),
      quantity: z
        .string()
        .trim()
        .regex(/^[1-9]\d?$/, 'Enter a number from 1 to 99'),
      partNumber: z.string().trim().max(60, 'Use at most 60 characters'),
    }),
  ),
  notes: z.string().trim().max(1000, 'Use at most 1000 characters'),
});
type Values = z.output<typeof schema>;

const newPart = { description: '', quantity: '1', partNumber: '' };
const partFields = ([0, 1, 2, 3, 4] as const).flatMap((index) =>
  (['description', 'quantity', 'partNumber'] as const).map((name) => `parts.${index}.${name}` as const),
);
const fieldNames = {
  workCompleted: 'workCompleted',
  sparePartNeeded: 'sparePartNeeded',
  notes: 'notes',
  ...Object.fromEntries(partFields.map((name) => [name, name])),
} as const;

/** What was done, and which parts are missing. The API takes it once and never changes it. */
export function ReportForm({ lead, onSend }: { lead: string; onSend: (report: NewReport) => Promise<unknown> }) {
  const [problem, setProblem] = useState<string>();
  const { register, control, handleSubmit, setError, formState } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { parts: [], notes: '' },
  });
  const { errors, isSubmitting } = formState;
  const parts = useFieldArray({ control, name: 'parts' });
  const list = useRef<HTMLDivElement>(null);

  const submit = handleSubmit(async (values) => {
    setProblem(undefined);
    try {
      await onSend({
        workCompleted: values.workCompleted === 'YES',
        sparePartNeeded: values.sparePartNeeded === 'YES',
        parts: values.parts.map(({ description, quantity, partNumber }) => ({
          description,
          quantity: Number(quantity),
          ...(partNumber ? { partNumber } : {}),
        })),
        ...(values.notes ? { notes: values.notes } : {}),
      });
    } catch (error) {
      setProblem(showApiErrors(error, setError, fieldNames));
    }
  });

  return (
    <Panel title="Your report" lead={lead}>
      <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
        <RadioGroup
          legend="Is the work done?"
          options={yesNo}
          error={errors.workCompleted?.message}
          {...register('workCompleted')}
        />
        <RadioGroup
          legend="Is a spare part needed?"
          options={yesNo}
          error={errors.sparePartNeeded?.message}
          {...register('sparePartNeeded', {
            onChange: ({ target }: { target: HTMLInputElement }) =>
              parts.replace(target.value === 'YES' ? [newPart] : []),
          })}
        />
        {parts.fields.length > 0 ? (
          <div ref={list} tabIndex={-1} role="group" aria-label="Parts" className="space-y-5 outline-none">
            {parts.fields.map(({ id }, index) => (
              <fieldset key={id} className="rounded-md border border-divider p-4">
                <legend className="px-1 font-semibold">Part {index + 1}</legend>
                <div className="space-y-5">
                  <Field
                    label="What is needed"
                    hint="Like “Flow sensor”."
                    autoComplete="off"
                    error={errors.parts?.[index]?.description?.message}
                    {...register(`parts.${index}.description`)}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="How many"
                      inputMode="numeric"
                      autoComplete="off"
                      error={errors.parts?.[index]?.quantity?.message}
                      {...register(`parts.${index}.quantity`)}
                    />
                    <Field
                      label="Part number (optional)"
                      autoComplete="off"
                      error={errors.parts?.[index]?.partNumber?.message}
                      {...register(`parts.${index}.partNumber`)}
                    />
                  </div>
                  {parts.fields.length > 1 ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        parts.remove(index);
                        // The button is gone, so the focus moves to the list it was in.
                        list.current?.focus();
                      }}
                    >
                      Remove part {index + 1}
                    </Button>
                  ) : null}
                </div>
              </fieldset>
            ))}
            {parts.fields.length < MAX_PARTS ? (
              <Button variant="secondary" onClick={() => parts.append(newPart)}>
                Add another part
              </Button>
            ) : null}
          </div>
        ) : null}
        <TextArea
          label="Notes (optional)"
          hint="What you did, and what is left to do. No phone numbers, email addresses or links."
          maxLength={1000}
          error={errors.notes?.message}
          {...register('notes')}
        />
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <div className="space-y-3">
          <p>The requester and our team read it. You cannot change it afterwards.</p>
          <Button type="submit" pending={isSubmitting} pendingLabel="Sending…">
            Send your report
          </Button>
        </div>
      </form>
    </Panel>
  );
}
