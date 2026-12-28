'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { ListState } from '@/components/app/ListState';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { Select } from '@/components/ui/Select';
import { useCatalog } from '@/lib/api/catalog';
import { call } from '@/lib/api/client';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';
import { api } from '@/lib/session/session';

import type { Machine } from './queries';

const FIRST_YEAR = 1970;
/** In the list of brands: one that the list does not have. */
const OTHER = 'OTHER';

const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);
const schema = z.object({
  categoryId: z.string().min(1, 'Choose the kind of machine'),
  brandId: z.string(),
  brandOther: optional(60),
  model: optional(100).min(1, 'Enter the model'),
  serialNumber: optional(60),
  installationYear: z
    .string()
    .trim()
    .refine((year) => !year || (/^\d{4}$/.test(year) && +year >= FIRST_YEAR && +year <= new Date().getFullYear()), {
      error: `Enter a year from ${FIRST_YEAR} until now, like 2019`,
    }),
  department: optional(100),
});
type Values = z.output<typeof schema>;

const fieldNames = {
  categoryId: 'categoryId',
  brandId: 'brandId',
  brandOther: 'brandOther',
  model: 'model',
  serialNumber: 'serialNumber',
  installationYear: 'installationYear',
  department: 'department',
} as const;

function create(orgId: string, values: Values) {
  const { categoryId, model, brandId, brandOther, serialNumber, installationYear, department } = values;
  return call(
    api.POST('/api/v1/organizations/{orgId}/equipment', {
      params: { path: { orgId } },
      body: {
        categoryId,
        model,
        ...(brandId && brandId !== OTHER ? { brandId } : brandOther ? { brandOther } : {}),
        ...(serialNumber ? { serialNumber } : {}),
        ...(installationYear ? { installationYear: Number(installationYear) } : {}),
        ...(department ? { department } : {}),
      },
    }),
  );
}

function change(orgId: string, machine: Machine, values: Values) {
  const { categoryId, model, brandId, brandOther, serialNumber, installationYear, department } = values;
  const isListed = brandId !== '' && brandId !== OTHER;
  const brandChanged = isListed
    ? brandId !== machine.brand?.id
    : machine.brand !== null || brandOther !== (machine.brandOther ?? '');
  return call(
    api.PATCH('/api/v1/organizations/{orgId}/equipment/{equipmentId}', {
      params: { path: { orgId, equipmentId: machine.id } },
      body: {
        // Only when changed: the API refuses a kind or brand that was taken out of its lists, even an unchanged one.
        ...(categoryId === machine.category.id ? {} : { categoryId }),
        ...(!brandChanged
          ? {}
          : isListed
            ? { brandId }
            : brandOther
              ? { brandOther }
              : { brandId: null, brandOther: null }),
        model,
        serialNumber: serialNumber || null,
        installationYear: installationYear ? Number(installationYear) : null,
        department: department || null,
        version: machine.version,
      },
    }),
  );
}

type FormProps = {
  orgId: string;
  /** To change it, as it was when editing began: its version guards against a change by someone else since. */
  machine?: Machine;
  onSaved: (machine: Machine) => void;
  onCancel: () => void;
};

/** Adds a machine, or changes it. The form waits for the lists it offers. */
export function MachineForm(props: FormProps) {
  const catalog = useCatalog();
  if (!catalog.data) return <ListState error={catalog.error} onRetry={catalog.refetch} />;
  return <LoadedForm {...props} catalog={catalog.data} />;
}

function LoadedForm({
  orgId,
  machine,
  onSaved,
  onCancel,
  catalog,
}: FormProps & { catalog: NonNullable<ReturnType<typeof useCatalog>['data']> }) {
  const [problem, setProblem] = useState<string>();
  const { register, control, handleSubmit, setError, setValue, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryId: machine?.category.id ?? '',
      brandId: machine?.brand?.id ?? (machine?.brandOther ? OTHER : ''),
      brandOther: machine?.brandOther ?? '',
      model: machine?.model ?? '',
      serialNumber: machine?.serialNumber ?? '',
      installationYear: machine?.installationYear ? String(machine.installationYear) : '',
      department: machine?.department ?? '',
    },
  });
  const { errors } = formState;
  const [categoryId, brandId] = useWatch({ control, name: ['categoryId', 'brandId'] });

  // What the machine has now stays a choice, even when it was taken out of the list.
  const withCurrent = (options: { value: string; label: string }[], current?: { id: string; name: string } | null) =>
    current && !options.some(({ value }) => value === current.id)
      ? [...options, { value: current.id, label: current.name }]
      : options;
  const categories = withCurrent(catalog.categories, machine?.category);
  const brandsOf = (category: string) =>
    withCurrent(
      catalog.brands.filter(({ categoryIds }) => categoryIds.includes(category)),
      category === machine?.category.id ? machine.brand : null,
    );
  const brands = brandsOf(categoryId);

  const submit = handleSubmit(async (entered) => {
    setProblem(undefined);
    // Without a list of brands only the text box shows, and it decides.
    const values = brands.length > 0 ? entered : { ...entered, brandId: '' };
    if (values.brandId === OTHER && !values.brandOther) {
      return setError('brandOther', { message: 'Enter the brand' }, { shouldFocus: true });
    }
    if (brands.length > 0 && values.brandId !== OTHER) values.brandOther = '';
    try {
      onSaved((await (machine ? change(orgId, machine, values) : create(orgId, values))).data);
    } catch (error) {
      setProblem(showApiErrors(error, setError, fieldNames));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
      <Select
        label="Kind of machine"
        options={[{ value: '', label: 'Choose…' }, ...categories]}
        error={errors.categoryId?.message}
        {...register('categoryId', {
          // A brand that does not make the new kind of machine is no longer in the list.
          onChange: (event: { target: { value: string } }) => {
            if (brandId !== OTHER && !brandsOf(event.target.value).some(({ value }) => value === brandId)) {
              setValue('brandId', '');
            }
          },
        })}
      />
      {brands.length > 0 ? (
        <Select
          label="Brand (optional)"
          options={[{ value: '', label: 'Not given' }, ...brands, { value: OTHER, label: 'Another brand' }]}
          error={errors.brandId?.message}
          {...register('brandId')}
        />
      ) : null}
      {brands.length === 0 || brandId === OTHER ? (
        <Field
          label={brands.length > 0 ? 'Name of the brand' : 'Brand (optional)'}
          autoComplete="off"
          error={errors.brandOther?.message}
          {...register('brandOther')}
        />
      ) : null}
      <Field
        label="Model"
        hint="Like Optima CT660."
        autoComplete="off"
        error={errors.model?.message}
        {...register('model')}
      />
      <Field
        label="Serial number (optional)"
        hint="Seen by your organization and, after our introduction, by the engineer of a job."
        autoComplete="off"
        spellCheck={false}
        error={errors.serialNumber?.message}
        {...register('serialNumber')}
      />
      <Field
        label="Year of installation (optional)"
        inputMode="numeric"
        maxLength={4}
        autoComplete="off"
        error={errors.installationYear?.message}
        {...register('installationYear')}
      />
      <Field
        label="Department (optional)"
        hint="Like Radiology, Block B. Without phone numbers or email addresses."
        autoComplete="off"
        error={errors.department?.message}
        {...register('department')}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
          {machine ? 'Save' : 'Add the machine'}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
