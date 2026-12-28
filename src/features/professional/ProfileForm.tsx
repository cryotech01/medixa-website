'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from '@/lib/forms/zod';

import { ListState } from '@/components/app/ListState';
import { Button } from '@/components/ui/Button';
import { CheckGroup } from '@/components/ui/CheckGroup';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { TextArea } from '@/components/ui/TextArea';
import { useCatalog } from '@/lib/api/catalog';
import { call } from '@/lib/api/client';
import { showApiErrors } from '@/lib/forms/api-errors';
import { api } from '@/lib/session/session';

import { capabilityName, useShowChanges, type CapabilityType, type Profile } from './queries';

const MAX_SKILLS = 20;
const splitSkills = (text: string) => [
  ...new Map(
    text
      .split(/[,\n]/)
      .map((skill) => skill.trim())
      .filter(Boolean)
      .map((skill) => [skill.toLowerCase(), skill]),
  ).values(),
];

const schema = z.object({
  capabilities: z.array(z.string()).min(1, 'Choose at least one'),
  experienceYears: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, 'Enter your years of experience, like 12')
    .refine((value) => Number(value) <= 60, { error: 'Enter at most 60 years' }),
  headline: z.string().trim().max(120, 'Use at most 120 characters'),
  bio: z.string().trim().max(1000, 'Use at most 1000 characters'),
  specializations: z
    .string()
    .refine((text) => splitSkills(text).length <= MAX_SKILLS, { error: `Enter at most ${MAX_SKILLS} skills` })
    .refine((text) => splitSkills(text).every((skill) => skill.length <= 60), {
      error: 'Use at most 60 characters for each skill, with commas between them',
    }),
  supportedCategoryIds: z.array(z.string()).max(30, 'Choose at most 30'),
  supportedBrandIds: z.array(z.string()).max(50, 'Choose at most 50'),
  serviceCities: z.array(z.string()).max(10, 'Choose at most 10'),
  isAcceptingJobs: z.boolean(),
});

type City = Profile['serviceCities'][number];

const fieldNames = {
  capabilities: 'capabilities',
  experienceYears: 'experienceYears',
  headline: 'headline',
  bio: 'bio',
  specializations: 'specializations',
  supportedCategoryIds: 'supportedCategoryIds',
  supportedBrandIds: 'supportedBrandIds',
  serviceCities: 'serviceCities',
} as const;

/** Creates the professional profile, or changes it. The form waits for the lists it offers. */
export function ProfileForm(props: { profile?: Profile; onDone?: (changed: boolean) => void }) {
  const catalog = useCatalog();
  if (!catalog.data) return <ListState error={catalog.error} onRetry={catalog.refetch} />;
  return <LoadedForm {...props} catalog={catalog.data} />;
}

function LoadedForm({
  profile,
  catalog,
  onDone,
}: {
  profile?: Profile;
  catalog: NonNullable<ReturnType<typeof useCatalog>['data']>;
  onDone?: (changed: boolean) => void;
}) {
  const router = useRouter();
  const show = useShowChanges();
  const [problem, setProblem] = useState<string>();
  // As it was when editing began: the API refuses the save when the profile was changed elsewhere since.
  const [version] = useState(profile?.version ?? 0);
  /** An entry that was taken out of the list cannot be sent again, so it is not kept. */
  const stillOffered = (options: { value: string }[], ids: readonly string[] = []) =>
    ids.filter((id) => options.some(({ value }) => value === id));

  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      capabilities: profile?.capabilities.map(({ type }) => type as string) ?? [],
      experienceYears: profile ? String(profile.experienceYears) : '',
      headline: profile?.headline ?? '',
      bio: profile?.bio ?? '',
      specializations: profile?.specializations.join(', ') ?? '',
      supportedCategoryIds: stillOffered(catalog.categories, profile?.supportedCategoryIds),
      supportedBrandIds: stillOffered(catalog.brands, profile?.supportedBrandIds),
      serviceCities: stillOffered(catalog.cities, profile?.serviceCities),
      isAcceptingJobs: profile?.isAcceptingJobs ?? true,
    },
  });
  const { errors } = formState;

  const submit = handleSubmit(async ({ capabilities, headline, bio, ...values }) => {
    setProblem(undefined);
    const common = {
      experienceYears: Number(values.experienceYears),
      specializations: splitSkills(values.specializations),
      supportedCategoryIds: values.supportedCategoryIds,
      supportedBrandIds: values.supportedBrandIds,
      serviceCities: values.serviceCities as City[],
      isAcceptingJobs: values.isAcceptingJobs,
    };
    try {
      if (profile) {
        const { data } = await call(
          api.PATCH('/api/v1/professional/profile', {
            body: { ...common, headline: headline || null, bio: bio || null, version },
          }),
        );
        show.profile(data);
        onDone?.(true);
      } else {
        const { data } = await call(
          api.POST('/api/v1/professional/profile', {
            body: {
              ...common,
              capabilities: capabilities as CapabilityType[],
              ...(headline ? { headline } : {}),
              ...(bio ? { bio } : {}),
            },
          }),
        );
        show.profile(data);
        router.push('/app/professional/verification');
      }
    } catch (error) {
      setProblem(showApiErrors(error, setError, fieldNames));
    }
  });

  const group = (
    name: 'capabilities' | 'supportedCategoryIds' | 'supportedBrandIds' | 'serviceCities',
    legend: string,
    options: { value: string; label: string }[],
    hint?: string,
  ) =>
    options.length > 0 ? (
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <CheckGroup
            legend={legend}
            {...(hint ? { hint } : {})}
            options={options}
            value={field.value}
            onChange={field.onChange}
            error={errors[name]?.message}
          />
        )}
      />
    ) : null;

  return (
    <form method="post" noValidate onSubmit={submit} className="max-w-2xl space-y-7 p-5 sm:p-6">
      {profile
        ? null
        : group(
            'capabilities',
            'I work as a',
            Object.entries(capabilityName).map(([value, label]) => ({ value, label })),
            'You can choose both. Each one is verified on its own.',
          )}
      <Field
        label="Years of experience"
        inputMode="numeric"
        maxLength={2}
        autoComplete="off"
        error={errors.experienceYears?.message}
        {...register('experienceYears')}
      />
      {group('serviceCities', 'Cities where I work', catalog.cities)}
      {group('supportedCategoryIds', 'Machines I service', catalog.categories, 'Decides which jobs you see.')}
      {group('supportedBrandIds', 'Brands I know', catalog.brands)}
      <Field
        label="Headline (optional)"
        hint="One line about you, like “CT and MRI service engineer”."
        autoComplete="off"
        error={errors.headline?.message}
        {...register('headline')}
      />
      <TextArea
        label="About your work (optional)"
        hint="Without phone numbers, email addresses or links: our team introduces you to the hospital."
        error={errors.bio?.message}
        {...register('bio')}
      />
      <Field
        label="Special skills (optional)"
        hint="With commas between them, like “CT tube replacement, detector calibration”."
        autoComplete="off"
        error={errors.specializations?.message}
        {...register('specializations')}
      />
      <label className="flex min-h-11 items-start gap-3 py-2">
        <input type="checkbox" className="size-6 shrink-0 accent-primary" {...register('isAcceptingJobs')} />
        <span>Tell me about new jobs that fit my profile</span>
      </label>
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={formState.isSubmitting} pendingLabel="Saving…">
          {profile ? 'Save' : 'Create the profile'}
        </Button>
        {profile ? (
          <Button variant="secondary" onClick={() => onDone?.(false)}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
