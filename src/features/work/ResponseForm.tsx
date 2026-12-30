'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { TextArea } from '@/components/ui/TextArea';
import { capabilityName } from '@/features/professional/queries';
import { ApiError } from '@/lib/api/errors';
import { momentInBox, momentOf } from '@/lib/format/dates';
import { paiseOf } from '@/lib/format/money';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import { workCalls, type FeedJob, type MyResponse, type NewResponse } from './queries';

const MAX_PAISE = 1_000_000_000;
const DAY = 24 * 60 * 60 * 1000;
const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);
// Also checked while other fields are still wrong, so that every message shows at once.
const always = { when: () => true };

/** `kept` is the time the response already has: it may lie in the past by now, as long as nobody changes it. */
const schemaOf = (kept: string) =>
  z
    .object({
      respondedAs: z.enum(['SERVICE_ENGINEER', 'SERVICE_TECHNICIAN'], { error: 'Choose how you would work' }),
      type: z.enum(['FIXED', 'VISIT_CHARGE', 'ESTIMATE_RANGE'], { error: 'Choose what your charge stands for' }),
      amount: z.string().refine((text) => paiseOf(text) !== undefined, 'Enter an amount in rupees, like 2,500'),
      maxAmount: z.string(),
      includes: optional(300),
      earliest: z.string().min(1, 'Choose the day and time'),
      note: optional(300),
      message: optional(1500),
    })
    .refine(({ amount }) => (paiseOf(amount) ?? 0) <= MAX_PAISE, {
      path: ['amount'],
      error: 'Enter at most ₹1,00,00,000',
      ...always,
    })
    .refine(({ type, maxAmount }) => type !== 'ESTIMATE_RANGE' || paiseOf(maxAmount) !== undefined, {
      path: ['maxAmount'],
      error: 'Enter an amount in rupees, like 5,000',
      ...always,
    })
    .refine(
      ({ type, amount, maxAmount }) => {
        const [from, to] = [paiseOf(amount), paiseOf(maxAmount)];
        return type !== 'ESTIMATE_RANGE' || from === undefined || to === undefined || (to > from && to <= MAX_PAISE);
      },
      { path: ['maxAmount'], error: 'Enter more than the lower amount, and at most ₹1,00,00,000', ...always },
    )
    .refine(
      ({ earliest }) => {
        if (!earliest || earliest === kept) return true;
        const ahead = Date.parse(momentOf(earliest)) - Date.now();
        return ahead > -60_000 && ahead <= 365 * DAY;
      },
      { path: ['earliest'], error: 'Choose a time from now on, at most a year ahead', ...always },
    );
type Values = z.output<ReturnType<typeof schemaOf>>;

const fieldNames = {
  respondedAs: 'respondedAs',
  'quote.type': 'type',
  'quote.amountPaise': 'amount',
  'quote.maxAmountPaise': 'maxAmount',
  'quote.includes': 'includes',
  'availability.earliestAt': 'earliest',
  'availability.note': 'note',
  message: 'message',
} as const;

const chargeTypes = [
  { value: 'FIXED', label: 'Fixed charge', hint: 'For the whole job.' },
  { value: 'VISIT_CHARGE', label: 'Visit charge', hint: 'For the visit. You quote further work later.' },
  { value: 'ESTIMATE_RANGE', label: 'Estimate', hint: 'From one amount to another.' },
];

const rupees = (paise: number | null | undefined) => (paise == null ? '' : String(paise / 100));

function quoteOf({ type, amount, maxAmount, includes }: Values): NewResponse['quote'] {
  return {
    type,
    amountPaise: paiseOf(amount) ?? 0,
    ...(type === 'ESTIMATE_RANGE' ? { maxAmountPaise: paiseOf(maxAmount) ?? 0 } : {}),
    ...(includes ? { includes } : {}),
  };
}
const availabilityOf = ({ earliest, note }: Values): NewResponse['availability'] => ({
  earliestAt: momentOf(earliest),
  ...(note ? { note } : {}),
});

/** Sends only what is new: each new charge keeps the one before it on record, and only ten changes are possible. */
async function change(response: MyResponse, values: Values, before: Partial<Values>) {
  const isNew = (...names: (keyof Values)[]) => names.some((name) => values[name] !== before[name]);
  const hasNewQuote =
    isNew('type', 'includes') ||
    paiseOf(values.amount) !== response.quote.amountPaise ||
    (values.type === 'ESTIMATE_RANGE' && paiseOf(values.maxAmount) !== response.quote.maxAmountPaise);
  const body = {
    ...(hasNewQuote ? { quote: quoteOf(values) } : {}),
    ...(isNew('earliest', 'note') ? { availability: availabilityOf(values) } : {}),
    ...(isNew('message') ? { message: values.message || null } : {}),
  };
  if (Object.keys(body).length > 0) await workCalls.change(response.id, body);
  return response.id;
}

type FormProps = { onSaved: (responseId: string) => unknown } & (
  | { jobId: string; canRespondAs: FeedJob['canRespondAs']; response?: undefined; onCancel?: undefined }
  | { response: MyResponse; onCancel: () => void }
);

/** Answers a job, or changes the answer while the requester is still choosing. */
export function ResponseForm(props: FormProps) {
  const { response, onSaved, onCancel } = props;
  const choices = props.response ? [props.response.respondedAs] : props.canRespondAs;
  const [problem, setProblem] = useState<string>();
  const [before] = useState((): Partial<Values> => ({
    ...(choices.length === 1 && choices[0] ? { respondedAs: choices[0] } : {}),
    ...(response ? { type: response.quote.type } : {}),
    amount: rupees(response?.quote.amountPaise),
    maxAmount: rupees(response?.quote.maxAmountPaise),
    includes: response?.quote.includes ?? '',
    earliest: response ? momentInBox(response.availability.earliestAt) : '',
    note: response?.availability.note ?? '',
    message: response?.message ?? '',
  }));
  const [schema] = useState(() => schemaOf(before.earliest ?? ''));
  const { register, control, handleSubmit, setError, formState } = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: before,
  });
  const { errors } = formState;
  const isRange = useWatch({ control, name: 'type' }) === 'ESTIMATE_RANGE';

  const submit = handleSubmit(async (values) => {
    setProblem(undefined);
    try {
      if (props.response) {
        await onSaved(await change(props.response, values, before));
        return;
      }
      const { data } = await workCalls.respond(props.jobId, {
        respondedAs: values.respondedAs,
        quote: quoteOf(values),
        availability: availabilityOf(values),
        ...(values.message ? { message: values.message } : {}),
      });
      await onSaved(data.id);
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.code === 'PROFESSIONAL_NOT_ELIGIBLE'
          ? 'This job does not take a response from you at the moment.'
          : showApiErrors(error, setError, fieldNames),
      );
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
      {choices.length > 1 ? (
        <RadioGroup
          legend="You would work as"
          options={choices.map((value) => ({ value, label: capabilityName[value] }))}
          error={errors.respondedAs?.message}
          {...register('respondedAs')}
        />
      ) : null}
      <RadioGroup
        legend="What does your charge stand for?"
        options={chargeTypes}
        error={errors.type?.message}
        {...register('type')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={isRange ? 'From, in rupees' : 'Your charge, in rupees'}
          inputMode="decimal"
          autoComplete="off"
          error={errors.amount?.message}
          {...register('amount')}
        />
        {isRange ? (
          <Field
            label="To, in rupees"
            inputMode="decimal"
            autoComplete="off"
            error={errors.maxAmount?.message}
            {...register('maxAmount')}
          />
        ) : null}
      </div>
      <Field
        label="What the charge includes (optional)"
        hint="Like “Visit and diagnosis”."
        autoComplete="off"
        error={errors.includes?.message}
        {...register('includes')}
      />
      <Field
        label="When could you come at the earliest?"
        hint="In Indian time."
        type="datetime-local"
        error={errors.earliest?.message}
        {...register('earliest')}
      />
      <Field
        label="About the time (optional)"
        hint="Like “Weekdays after 6 pm”."
        autoComplete="off"
        error={errors.note?.message}
        {...register('note')}
      />
      <TextArea
        label="Message (optional)"
        hint="Your experience with this machine or fault. No names, phone numbers, email addresses or links."
        maxLength={1500}
        error={errors.message?.message}
        {...register('message')}
      />
      {response ? null : (
        <p className="text-muted">
          Responding is free. The charge is information for the requester: you agree the work and the payment directly
          with them.
        </p>
      )}
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={formState.isSubmitting} pendingLabel={response ? 'Saving…' : 'Sending…'}>
          {response ? 'Save' : 'Send your response'}
        </Button>
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
