'use client';

import Link from 'next/link';

import { ListState } from '@/components/app/ListState';
import { buttonClass } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';

import { CheckPanel } from './CheckPanel';
import { ProfessionalLayout } from './ProfessionalLayout';
import { capabilityName, useDocumentTypes, useRecords, type Profile } from './queries';

/** Identity and each capability are checked by DOTMEDIXA staff, from the documents sent here (BR-21, BR-27, BR-28). */
export function VerificationPage() {
  return (
    <ProfessionalLayout
      title="Verification"
      lead="Our team checks your documents. You can respond to jobs once your identity and your work are verified."
    >
      {(profile) =>
        profile ? (
          <Checks profile={profile} />
        ) : (
          <div className="space-y-4">
            <p>Create your professional profile first. Then you can send your documents.</p>
            <Link href="/app/professional" className={buttonClass()}>
              Create your profile
            </Link>
          </div>
        )
      }
    </ProfessionalLayout>
  );
}

function Checks({ profile }: { profile: Profile }) {
  const records = useRecords();
  const types = useDocumentTypes();
  if (!records.data || !types.data) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState
          error={records.error ?? types.error}
          onRetry={() => Promise.all([records.refetch(), types.refetch()])}
        />
      </div>
    );
  }
  const verified = profile.capabilities.filter(({ effectivelyVerified }) => effectivelyVerified);
  const parts = [
    { title: 'Your identity', capabilityType: null, state: profile.identityVerification },
    ...profile.capabilities.map(({ type, verificationStatus, verifiedUntil }) => ({
      title: capabilityName[type],
      capabilityType: type,
      state: { status: verificationStatus, verifiedUntil },
    })),
  ];
  return (
    <>
      {verified.length > 0 ? (
        <Notice kind="info">
          You are verified as a {verified.map(({ type }) => capabilityName[type].toLowerCase()).join(' and a ')}.
        </Notice>
      ) : null}
      {parts.map(({ title, capabilityType, state }) => (
        <CheckPanel
          key={title}
          title={title}
          capabilityType={capabilityType}
          state={state}
          mayChange={profile.status === 'ACTIVE'}
          records={records.data.filter((record) => record.capabilityType === capabilityType)}
          documentTypes={types.data.filter((type) => type.capabilityType === capabilityType)}
        />
      ))}
    </>
  );
}
