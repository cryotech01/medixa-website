'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { Button, buttonClass } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api } from '@/lib/session/session';
import { useSession } from '@/lib/session/useSession';

import { ProfessionalLayout } from './ProfessionalLayout';
import { ProfileForm } from './ProfileForm';
import { capabilityName, useCatalog, useShowChanges, type CapabilityType, type Profile } from './queries';
import { StatusText } from './StatusText';

/** The person's work as a service engineer or technician: create it, see it, change it. */
export function ProfilePage() {
  return (
    <ProfessionalLayout title="Your work" lead="What you service, where, and your experience.">
      {(profile) => (profile ? <OwnProfile profile={profile} /> : <NewProfile />)}
    </ProfessionalLayout>
  );
}

function NewProfile() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  if (!session.user.emailVerified) {
    return (
      <Notice kind="info">
        <p>Confirm your email address first. Then you can create your professional profile.</p>
        <DocumentLink href="/verify-email" className="text-link mt-1 inline-flex min-h-11 items-center">
          Send the link again
        </DocumentLink>
      </Notice>
    );
  }
  return (
    <Panel
      title="Create your professional profile"
      lead="It is free. Hospitals never see your phone number or email address: our team introduces you."
    >
      <ProfileForm />
    </Panel>
  );
}

function OwnProfile({ profile }: { profile: Profile }) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const mayEdit = profile.status === 'ACTIVE';

  if (editing) {
    return (
      <Panel title="Edit your profile">
        <ProfileForm
          profile={profile}
          onDone={(changed) => {
            setEditing(false);
            setSaved(changed);
          }}
        />
      </Panel>
    );
  }
  return (
    <>
      {saved ? <Notice kind="success">Your profile is saved.</Notice> : null}
      {profile.serviceCities.length === 0 || profile.supportedCategoryIds.length === 0 ? (
        <Notice kind="info">To see jobs, your profile needs at least one city and one kind of machine.</Notice>
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Your profile" lead="A hospital sees this, without your name, when you respond to its job.">
          <Details profile={profile} />
          {mayEdit ? (
            <div className="border-t border-divider px-5 py-5 sm:px-6">
              <Button
                variant="secondary"
                onClick={() => {
                  setSaved(false);
                  setEditing(true);
                }}
              >
                Edit the profile
              </Button>
            </div>
          ) : null}
        </Panel>
        <Capabilities profile={profile} mayEdit={mayEdit} />
      </div>
    </>
  );
}

function Details({ profile }: { profile: Profile }) {
  const catalog = useCatalog();
  if (!catalog.data) return <ListState error={catalog.error} onRetry={catalog.refetch} />;
  const names = (options: { value: string; label: string }[], ids: readonly string[]) =>
    options
      .filter(({ value }) => ids.includes(value))
      .map(({ label }) => label)
      .join(', ');
  const years = profile.experienceYears;
  const facts = [
    ['Headline', profile.headline],
    ['About your work', profile.bio],
    ['Experience', `${years} ${years === 1 ? 'year' : 'years'}`],
    ['Special skills', profile.specializations.join(', ')],
    ['Machines', names(catalog.data.categories, profile.supportedCategoryIds)],
    ['Brands', names(catalog.data.brands, profile.supportedBrandIds)],
    ['Cities', names(catalog.data.cities, profile.serviceCities)],
    ['Alerts about new jobs', profile.isAcceptingJobs ? 'On' : 'Paused'],
  ] as const;
  return (
    <dl className="divide-y divide-divider">
      {facts.map(([name, value]) => (
        <div key={name} className="px-5 py-3 sm:px-6">
          <dt className="text-sm text-muted">{name}</dt>
          <dd className={value ? 'whitespace-pre-line break-words font-medium' : 'text-muted'}>
            {value || 'Not filled in'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Capabilities({ profile, mayEdit }: { profile: Profile; mayEdit: boolean }) {
  const show = useShowChanges();
  const add = useMutation({
    mutationFn: (type: CapabilityType) => call(api.POST('/api/v1/professional/capabilities', { body: { type } })),
    onSuccess: ({ data }) => show.profile(data),
  });
  const remove = useMutation({
    mutationFn: (type: CapabilityType) =>
      call(api.DELETE('/api/v1/professional/capabilities/{type}', { params: { path: { type } } })),
    onSuccess: ({ data }) => show.profile(data),
  });
  const problem = add.error ?? remove.error;
  const missing = (Object.keys(capabilityName) as CapabilityType[]).filter(
    (type) => !profile.capabilities.some((capability) => capability.type === type),
  );
  return (
    <Panel title="What you work as" lead="Each one is verified on its own.">
      {problem ? (
        <div className="px-5 pt-5 sm:px-6">
          <Notice kind="error">{errorMessage(problem)}</Notice>
        </div>
      ) : null}
      <ul className="divide-y divide-divider">
        {profile.capabilities.map(({ type, verificationStatus }) => (
          <li key={type} className="space-y-3 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span className="font-medium">{capabilityName[type]}</span>
              <StatusText status={verificationStatus} />
            </div>
            {/* The API keeps at least one, and refuses while a request is waiting for review. */}
            {mayEdit && profile.capabilities.length > 1 && verificationStatus !== 'PENDING' ? (
              <ConfirmButton
                question={`Stop working as a ${capabilityName[type].toLowerCase()}?`}
                confirmLabel="Remove it"
                pending={remove.isPending}
                pendingLabel="Removing…"
                onConfirm={() => remove.mutate(type)}
              >
                Remove
              </ConfirmButton>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3 border-t border-divider px-5 py-5 sm:px-6">
        <Link href="/app/professional/verification" className={buttonClass()}>
          Go to verification
        </Link>
        {mayEdit
          ? missing.map((type) => (
              <Button
                key={type}
                variant="secondary"
                pending={add.isPending}
                pendingLabel="Adding…"
                onClick={() => add.mutate(type)}
              >
                {`Add ${capabilityName[type].toLowerCase()}`}
              </Button>
            ))
          : null}
      </div>
    </Panel>
  );
}
