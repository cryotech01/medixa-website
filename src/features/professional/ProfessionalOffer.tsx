'use client';

import Link from 'next/link';

import { Panel } from '@/components/app/Panel';
import { buttonClass } from '@/components/ui/Button';

import { useProfile } from './queries';

/** An offer to people without a professional profile. */
export function ProfessionalOffer() {
  const { data: profile } = useProfile();
  if (profile !== null) return null;
  return (
    <Panel title="Do you service imaging machines?">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p>Create a free professional profile, get verified, and respond to jobs of hospitals in your city.</p>
        <Link href="/app/professional" className={buttonClass('secondary')}>
          Create your professional profile
        </Link>
      </div>
    </Panel>
  );
}
