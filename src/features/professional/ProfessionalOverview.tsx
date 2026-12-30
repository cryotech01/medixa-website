'use client';

import { Briefcase, ClipboardText, Handshake, SealCheck } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { Facts } from '@/components/app/Facts';
import { LinkCard } from '@/components/app/LinkCard';
import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';
import { cityName } from '@/features/account/useContexts';
import { jobsPath } from '@/features/jobs/queries';
import { FEED_PATH } from '@/features/work/queries';

import { ProfessionalLayout } from './ProfessionalLayout';
import { ProfessionalOffer } from './ProfessionalOffer';
import { capabilityName, type Profile } from './queries';
import { StatusText } from './StatusText';

/** The first page of an engineer's or technician's workspace: how the verification stands, and what hospitals look for. */
export function ProfessionalOverview() {
  return (
    <ProfessionalLayout title="Your work" lead="Your verification, and the profile hospitals see when you respond.">
      {(profile) => (profile ? <Overview profile={profile} /> : <ProfessionalOffer />)}
    </ProfessionalLayout>
  );
}

function Overview({ profile }: { profile: Profile }) {
  const checks = [
    { name: 'Your identity', status: profile.identityVerification.status },
    ...profile.capabilities.map(({ type, verificationStatus }) => ({
      name: capabilityName[type],
      status: verificationStatus,
    })),
  ];
  const isOpen = checks.some(({ status }) => status !== 'VERIFIED' && status !== 'PENDING');
  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel
          title="Your verification"
          lead={isOpen ? 'Send your documents, so that our team can verify you.' : undefined}
        >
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
          {isOpen && profile.status === 'ACTIVE' ? (
            <div className="border-t border-divider px-5 py-5 sm:px-6">
              <Link href="/app/professional/verification" className={buttonClass()}>
                Continue the verification
              </Link>
            </div>
          ) : null}
        </Panel>
        <Panel title="Your availability">
          <Facts
            facts={[
              ['New jobs', profile.isAcceptingJobs ? 'You are taking new jobs' : 'You are not taking new jobs'],
              ['Cities', profile.serviceCities.map((city) => cityName[city]).join(', ')],
              ['Experience', `${profile.experienceYears} ${profile.experienceYears === 1 ? 'year' : 'years'}`],
            ]}
          />
        </Panel>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <LinkCard
          href={FEED_PATH}
          icon={Briefcase}
          title="Work"
          text="Jobs that fit you, your responses, and who chose you."
        />
        <LinkCard
          href={jobsPath(null)}
          icon={Handshake}
          title="Requests"
          text="Find a helper or a specialist for your own work."
        />
        <LinkCard
          href="/app/professional"
          icon={ClipboardText}
          title="Profile"
          text="Your skills, machines, cities and availability."
        />
        <LinkCard
          href="/app/professional/verification"
          icon={SealCheck}
          title="Verification"
          text="Your documents, and what our team answered."
        />
      </div>
    </>
  );
}
