'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';

import { capabilityName, useProfile } from './queries';
import { StatusText } from './StatusText';

/**
 * On the home page: an offer to people without a professional profile, and the state of it to those who chose to work
 * with theirs (`?as=professional`).
 */
export function ProfessionalPanel() {
  const isChosen = useSearchParams().get('as') === 'professional';
  const isInOrganization = useSearchParams().has('org');
  const { data: profile } = useProfile();
  if (profile === undefined || isInOrganization) return null;
  if (profile === null) {
    return (
      <Panel title="Do you service imaging machines?">
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <p>Create a free professional profile, get verified, and respond to jobs of hospitals in your city.</p>
          <Link href="/app/professional" className={buttonClass()}>
            Create your professional profile
          </Link>
        </div>
      </Panel>
    );
  }
  if (!isChosen) return null;
  const checks = [
    { name: 'Your identity', status: profile.identityVerification.status },
    ...profile.capabilities.map(({ type, verificationStatus }) => ({
      name: capabilityName[type],
      status: verificationStatus,
    })),
  ];
  return (
    <Panel title="Your professional profile">
      <dl className="divide-y divide-divider">
        {checks.map(({ name, status }) => (
          <div key={name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 sm:px-6">
            <dt>{name}</dt>
            <dd>
              <StatusText status={status} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3 border-t border-divider px-5 py-5 sm:px-6">
        <Link href="/app/professional/verification" className={buttonClass()}>
          Verification
        </Link>
        <Link href="/app/professional" className={buttonClass('secondary')}>
          Open the profile
        </Link>
      </div>
    </Panel>
  );
}
