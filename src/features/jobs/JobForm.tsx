'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { ListState } from '@/components/app/ListState';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { machineName, useMachinesInUse, type MachineRow } from '@/features/equipment/queries';
import { useOrganization } from '@/features/organizations/queries';
import { useCatalog } from '@/lib/api/catalog';
import { dayAfter } from '@/lib/format/dates';
import { showApiErrors } from '@/lib/forms/api-errors';
import { z } from '@/lib/forms/zod';

import { equipmentName, urgencyName } from './names';
import { jobCalls, useJobTypes, type Job, type JobType, type Owner, type TypedEquipment } from './queries';

/** In the list of machines or brands: one that the list does not have. */
const OTHER = 'OTHER';

const optional = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);
const isTyped = ({ machine }: { machine: string }) => machine === OTHER;
// Also checked while other fields are still wrong, so that every message shows at once.
const always = { when: () => true };

const schema = z
  .object({
    jobType: z.string().min(1, 'Choose the kind of work'),
    machine: z.string().min(1, 'Choose the machine'),
    categoryId: z.string(),
    brandId: z.string(),
    brandOther: optional(60),
    model: optional(100),
    title: optional(120).min(5, 'Write a short title, of at least 5 characters'),
    faultDescription: optional(3000).min(20, 'Describe the work in at least 20 characters'),
    city: z.enum(['PUNE', 'MUMBAI'], { error: 'Choose a city' }),
    area: optional(60).refine((area) => area.length !== 1, { error: 'Use at least 2 characters' }),
    urgency: z.enum(['CRITICAL', 'HIGH', 'NORMAL', 'SCHEDULED'], { error: 'Choose how urgent it is' }),
    from: z.string(),
    to: z.string(),
    note: optional(300),
  })
  .refine((job) => !isTyped(job) || job.categoryId, {
    path: ['categoryId'],
    error: 'Choose the kind of machine',
    ...always,
  })
  .refine((job) => !isTyped(job) || job.model.trim(), { path: ['model'], error: 'Enter the model', ...always })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ['to'],
    error: 'Choose the same day or a later one',
    ...always,
  });
type Values = z.output<typeof schema>;
/** The city and the urgency are open until someone chooses them. */
type Start = Omit<Values, 'city' | 'urgency'> & Partial<Pick<Values, 'city' | 'urgency'>>;

const fieldNames = {
  jobType: 'jobType',
  equipmentId: 'machine',
  equipment: 'machine',
  'equipment.categoryId': 'categoryId',
  'equipment.brandId': 'brandId',
  'equipment.brandOther': 'brandOther',
  'equipment.model': 'model',
  title: 'title',
  faultDescription: 'faultDescription',
  city: 'city',
  area: 'area',
  urgency: 'urgency',
  'preferredSchedule.from': 'from',
  'preferredSchedule.to': 'to',
  'preferredSchedule.note': 'note',
} as const;

const urgencies = [
  { value: 'CRITICAL', label: urgencyName.CRITICAL, hint: 'The machine is down.' },
  { value: 'HIGH', label: urgencyName.HIGH, hint: 'It works, but needs attention soon.' },
  { value: 'NORMAL', label: urgencyName.NORMAL, hint: 'In the coming days.' },
  { value: 'SCHEDULED', label: urgencyName.SCHEDULED, hint: 'Planned work, on a day you choose.' },
];

/** The whole day in India. */
const dayStart = (day: string) => `${day}T00:00:00+05:30`;
const dayEnd = (day: string) => `${day}T23:59:59+05:30`;
const dayOf = (iso: string | null | undefined) => (iso ? dayAfter(Date.parse(iso), 0) : '');

function scheduleOf({ from, to, note }: Values) {
  if (!from && !to && !note) return undefined;
  return {
    ...(from ? { from: dayStart(from) } : {}),
    ...(to ? { to: dayEnd(to) } : {}),
    ...(note ? { note } : {}),
  };
}

function typedEquipment({ categoryId, brandId, brandOther, model }: Values): TypedEquipment {
  return {
    categoryId,
    model,
    ...(brandId && brandId !== OTHER ? { brandId } : brandOther ? { brandOther } : {}),
  };
}

function post(owner: Owner, values: Values) {
  const { jobType, machine, title, faultDescription, city, area, urgency } = values;
  const schedule = scheduleOf(values);
  return jobCalls(owner).post({
    jobType,
    ...(machine === OTHER ? { equipment: typedEquipment(values) } : { equipmentId: machine }),
    title,
    faultDescription,
    city,
    urgency,
    ...(area ? { area } : {}),
    ...(schedule ? { preferredSchedule: schedule } : {}),
  });
}

/** The kind of work, the machine and the city go along only when changed: they are locked once someone responded. */
function change(owner: Owner, job: Job, values: Values, before: Start) {
  const { jobType, machine, title, faultDescription, city, area, urgency } = values;
  const typedChanged =
    machine === OTHER &&
    (['machine', 'categoryId', 'brandId', 'brandOther', 'model'] as const).some(
      (name) => values[name] !== before[name],
    );
  return jobCalls(owner).change(job.id, {
    ...(jobType === before.jobType ? {} : { jobType }),
    ...(typedChanged
      ? { equipment: typedEquipment(values) }
      : machine !== before.machine
        ? { equipmentId: machine }
        : {}),
    ...(city === before.city ? {} : { city }),
    title,
    faultDescription,
    area: area || null,
    urgency,
    preferredSchedule: scheduleOf(values) ?? null,
    version: job.version,
  });
}

type FormProps = {
  owner: Owner;
  /** To change it, as it was when editing began: its version guards against a change by someone else since. */
  job?: Job;
  /** The machine to begin with, for a new job. */
  machineId?: string;
  onSaved: (jobId: string) => void;
  onCancel: () => void;
};

/** Posts a job, or changes it. The form waits for the lists it offers. */
export function JobForm(props: FormProps) {
  const catalog = useCatalog();
  const jobTypes = useJobTypes();
  const machines = useMachinesInUse(props.owner ?? '', props.owner !== null);
  const organization = useOrganization(props.owner ?? '', props.owner !== null && !props.job);
  const waitsForOrganization = organization.isLoading;
  if (!catalog.data || !jobTypes.data || (props.owner && !machines.data) || waitsForOrganization) {
    return (
      <ListState
        error={catalog.error ?? jobTypes.error ?? machines.error}
        onRetry={() =>
          Promise.all([catalog.refetch(), jobTypes.refetch(), ...(props.owner ? [machines.refetch()] : [])])
        }
      />
    );
  }
  return (
    <LoadedForm
      {...props}
      catalog={catalog.data}
      jobTypes={jobTypes.data}
      machines={machines.data ?? []}
      homeCity={organization.data?.address.city}
    />
  );
}

function LoadedForm({
  owner,
  job,
  machineId = '',
  onSaved,
  onCancel,
  catalog,
  jobTypes,
  machines,
  homeCity,
}: FormProps & {
  catalog: NonNullable<ReturnType<typeof useCatalog>['data']>;
  jobTypes: JobType[];
  machines: MachineRow[];
  homeCity: Values['city'] | undefined;
}) {
  const [problem, setProblem] = useState<string>();
  const startCity = job?.city ?? homeCity;
  // Without a register there is nothing to choose from: the machine is described.
  const [before] = useState((): Start => ({
    jobType: job?.jobType.key ?? '',
    machine: job
      ? (job.equipmentId ?? OTHER)
      : machines.length === 0
        ? OTHER
        : machines.some(({ id }) => id === machineId)
          ? machineId
          : '',
    categoryId: job?.equipment.categoryId ?? '',
    brandId: job?.equipment.brandId ?? (job?.equipment.brandName ? OTHER : ''),
    brandOther: job && !job.equipment.brandId ? job.equipment.brandName : '',
    model: job?.equipment.model ?? '',
    title: job?.title ?? '',
    faultDescription: job?.faultDescription ?? '',
    ...(startCity ? { city: startCity } : {}),
    area: job?.area ?? '',
    ...(job ? { urgency: job.urgency } : {}),
    from: dayOf(job?.preferredSchedule?.from),
    to: dayOf(job?.preferredSchedule?.to),
    note: job?.preferredSchedule?.note ?? '',
  }));
  const { register, control, handleSubmit, setError, setValue, formState } = useForm<
    z.input<typeof schema>,
    unknown,
    Values
  >({
    resolver: zodResolver(schema),
    defaultValues: before,
  });
  const { errors } = formState;
  const [machine, categoryId, brandId] = useWatch({ control, name: ['machine', 'categoryId', 'brandId'] });
  const isLocked = job !== undefined && job.responseCount > 0;

  // What the job has now stays a choice, even when it was taken out of the list.
  const withCurrent = (options: { value: string; label: string }[], value?: string | null, label?: string) =>
    value && label && !options.some((option) => option.value === value) ? [...options, { value, label }] : options;
  const kinds = jobTypes
    .filter((type) => (owner ? type.postableByOrganizations : type.postableByCapabilities.includes('SERVICE_ENGINEER')))
    .map(({ key, name, description }) => ({ value: key, label: name, hint: `${description}.` }));
  const machineChoices = withCurrent(
    machines.map((item) => ({
      value: item.id,
      label: [machineName(item), item.category.name, item.department].filter(Boolean).join(', '),
    })),
    job?.equipmentId,
    job ? equipmentName(job) : undefined,
  );
  const brandsOf = (category: string) =>
    withCurrent(
      catalog.brands.filter(({ categoryIds }) => categoryIds.includes(category)),
      category === job?.equipment.categoryId ? job.equipment.brandId : null,
      job?.equipment.brandName,
    );
  const brands = brandsOf(categoryId);

  const submit = handleSubmit(async (entered) => {
    setProblem(undefined);
    const values = { ...entered };
    // Without a list of brands only the text box shows, and it decides.
    if (brands.length === 0) values.brandId = values.brandOther ? OTHER : '';
    else if (values.brandId !== OTHER) values.brandOther = '';
    else if (values.machine === OTHER && !values.brandOther) {
      return setError('brandOther', { message: 'Enter the brand' }, { shouldFocus: true });
    }
    try {
      const { data } = await (job ? change(owner, job, values, before) : post(owner, values));
      onSaved(data.id);
    } catch (error) {
      setProblem(showApiErrors(error, setError, fieldNames));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
      {isLocked ? (
        <Notice kind="info">
          Engineers have already quoted for this job, so its kind of work, machine and city stay as they are.
        </Notice>
      ) : (
        <>
          <RadioGroup
            legend="Kind of work"
            options={withCurrent(kinds, job?.jobType.key, job?.jobType.name)}
            error={errors.jobType?.message}
            {...register('jobType')}
          />
          {machineChoices.length > 0 ? (
            <Select
              label="Machine"
              options={[
                { value: '', label: 'Choose…' },
                ...machineChoices,
                { value: OTHER, label: 'A machine that is not in the register' },
              ]}
              error={errors.machine?.message}
              {...register('machine')}
            />
          ) : null}
          {machine === OTHER ? (
            <>
              <Select
                label="Kind of machine"
                options={[{ value: '', label: 'Choose…' }, ...catalog.categories]}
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
            </>
          ) : null}
        </>
      )}
      <Field
        label="Title"
        hint="Like “CT scanner does not start”."
        autoComplete="off"
        maxLength={120}
        error={errors.title?.message}
        {...register('title')}
      />
      <TextArea
        label={owner ? 'What is wrong, or what needs to be done' : 'What you need help with'}
        hint="Error codes, what happened before, what was tried. No patient details, names or phone numbers."
        rows={6}
        maxLength={3000}
        error={errors.faultDescription?.message}
        {...register('faultDescription')}
      />
      <RadioGroup
        legend="How urgent is it?"
        options={urgencies}
        error={errors.urgency?.message}
        {...register('urgency')}
      />
      {isLocked ? null : (
        <RadioGroup legend="City" options={catalog.cities} error={errors.city?.message} {...register('city')} />
      )}
      <Field
        label="Area (optional)"
        hint="Only the part of the city, like Hinjewadi. Not your name or address."
        autoComplete="off"
        error={errors.area?.message}
        {...register('area')}
      />
      <fieldset className="space-y-5">
        <legend className="font-semibold">When could the work be done? (optional)</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="From" type="date" error={errors.from?.message} {...register('from')} />
          <Field label="Until" type="date" error={errors.to?.message} {...register('to')} />
        </div>
        <Field
          label="Times that suit you"
          hint="Like “Weekdays after 6 pm”."
          autoComplete="off"
          error={errors.note?.message}
          {...register('note')}
        />
      </fieldset>
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={formState.isSubmitting} pendingLabel={job ? 'Saving…' : 'Posting…'}>
          {job ? 'Save' : owner ? 'Post the job' : 'Post the request'}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
