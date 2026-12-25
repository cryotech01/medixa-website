'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { ListState } from '@/components/app/ListState';
import { PageBand } from '@/components/app/PageBand';
import { Notice } from '@/components/ui/Notice';

import { useProfile, type Profile } from './queries';

const tabs = [
  { href: '/app/professional', label: 'Profile' },
  { href: '/app/professional/verification', label: 'Verification' },
];

/** The frame of both professional pages: heading, the two parts, and a suspension with its reason. */
export function ProfessionalLayout({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  /** Gets `null` when there is no professional profile yet. */
  children: (profile: Profile | null) => ReactNode;
}) {
  const profile = useProfile();
  const pathname = usePathname();
  return (
    <>
      <PageBand eyebrow="Professional profile" title={title} lead={lead} />
      <div className="container-page space-y-6 py-8 sm:py-12">
        {profile.data ? (
          <nav aria-label="Professional profile" className="flex gap-6 border-b border-divider">
            {tabs.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={clsx(
                  '-mb-px inline-flex min-h-11 items-center border-b-2 font-semibold',
                  pathname === href ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-primary',
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
        {profile.data?.status === 'SUSPENDED' ? (
          <Notice kind="info">
            <p className="font-semibold">Your professional profile is suspended.</p>
            {profile.data.statusReason ? <p>Reason: {profile.data.statusReason}</p> : null}
            <p>You can still see it, but not change it. Write to support@dotmedixa.com for help.</p>
          </Notice>
        ) : null}
        {profile.data === undefined ? (
          <div className="rounded-lg border border-divider">
            <ListState error={profile.error} onRetry={profile.refetch} />
          </div>
        ) : (
          children(profile.data)
        )}
      </div>
    </>
  );
}
