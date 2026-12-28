'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ListState } from '@/components/app/ListState';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { organizationKind } from '@/features/account/useContexts';
import { ApiError } from '@/lib/api/errors';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import { useCities, type Organization } from './queries';

const required = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Use at most ${max} characters`);

const schema = z.object({
  type: z.enum(['HOSPITAL', 'DIAGNOSTIC_CENTRE'], { error: 'Choose one' }),
  name: z.string().trim().min(2, 'Enter the name').max(150, 'Use at most 150 characters'),
  line1: required(200, 'Enter the building and street'),
  line2: z.string().trim().max(200, 'Use at most 200 characters'),
  locality: required(100, 'Enter the area'),
  city: z.enum(['PUNE', 'MUMBAI'], { error: 'Choose a city' }),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter the 6 digits of the PIN code, like 411004'),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([0-9A-Z]{15})?$/, 'A GSTIN has 15 letters and digits'),
  registrationNumber: z.string().trim().max(60, 'Use at most 60 characters'),
});

/** What the API takes, for a new organization and for a change. */
export type OrganizationDetails = ReturnType<typeof toDetails>;

function toDetails({ type, name, line2, gstin, registrationNumber, ...address }: z.infer<typeof schema>) {
  return {
    type,
    name,
    address: { ...address, ...(line2 ? { line2 } : {}) },
    // Sent as a whole, so an emptied number is removed.
    registrationDetails: { ...(gstin ? { gstin } : {}), ...(registrationNumber ? { registrationNumber } : {}) },
  };
}

const fieldNames = {
  type: 'type',
  name: 'name',
  'address.line1': 'line1',
  'address.line2': 'line2',
  'address.locality': 'locality',
  'address.city': 'city',
  'address.pincode': 'pincode',
  'registrationDetails.gstin': 'gstin',
  'registrationDetails.registrationNumber': 'registrationNumber',
} as const;

const kinds = Object.entries(organizationKind).map(([value, label]) => ({ value, label }));

/** The details of an organization. `onSave` sends them; an error it throws is shown here. */
export function OrganizationForm({
  organization,
  saveLabel,
  refusals = {},
  onSave,
  onCancel,
}: {
  organization?: Organization;
  saveLabel: string;
  /** Sentences for error codes whose general sentence would not help here. */
  refusals?: Record<string, string>;
  onSave: (details: OrganizationDetails) => Promise<void>;
  onCancel?: () => void;
}) {
  const cities = useCities();
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, formState } = useForm<
    z.input<typeof schema>,
    unknown,
    z.output<typeof schema>
  >({
    resolver: zodResolver(schema),
    defaultValues: {
      ...(organization ? { type: organization.type, city: organization.address.city } : {}),
      name: organization?.name ?? '',
      line1: organization?.address.line1 ?? '',
      line2: organization?.address.line2 ?? '',
      locality: organization?.address.locality ?? '',
      pincode: organization?.address.pincode ?? '',
      gstin: organization?.registrationDetails.gstin ?? '',
      registrationNumber: organization?.registrationDetails.registrationNumber ?? '',
    },
  });
  const { errors } = formState;
  if (!cities.data) return <ListState error={cities.error} onRetry={cities.refetch} />;

  const submit = handleSubmit(async (values) => {
    setProblem(undefined);
    try {
      await onSave(toDetails(values));
    } catch (error) {
      const refusal = error instanceof ApiError ? refusals[error.code] : undefined;
      setProblem(refusal ?? showApiErrors(error, setError, fieldNames));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
      <RadioGroup legend="What is it?" options={kinds} error={errors.type?.message} {...register('type')} />
      <Field
        label="Name"
        hint="As people know it, and as it is listed publicly."
        autoComplete="organization"
        error={errors.name?.message}
        {...register('name')}
      />
      <Field
        label="Building and street"
        autoComplete="address-line1"
        error={errors.line1?.message}
        {...register('line1')}
      />
      <Field
        label="More about the address (optional)"
        hint="Like the floor, the wing or a landmark."
        autoComplete="address-line2"
        error={errors.line2?.message}
        {...register('line2')}
      />
      <Field label="Area" hint="Like Erandwane." error={errors.locality?.message} {...register('locality')} />
      <RadioGroup
        legend="City"
        options={cities.data.map(({ code, name }) => ({ value: code, label: name }))}
        error={errors.city?.message}
        {...register('city')}
      />
      <Field
        label="PIN code"
        inputMode="numeric"
        maxLength={6}
        autoComplete="postal-code"
        error={errors.pincode?.message}
        {...register('pincode')}
      />
      <Field
        label="GSTIN (optional)"
        hint="A GSTIN or a registration number helps our team verify you."
        maxLength={15}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        error={errors.gstin?.message}
        {...register('gstin')}
      />
      <Field
        label="Registration number (optional)"
        hint="Your clinical establishment registration, or another one."
        autoComplete="off"
        error={errors.registrationNumber?.message}
        {...register('registrationNumber')}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
          {saveLabel}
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
