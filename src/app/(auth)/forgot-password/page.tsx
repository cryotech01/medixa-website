import type { Metadata } from 'next';
import Link from 'next/link';

import { EmailLinkForm } from '@/features/auth/EmailLinkForm';
import { StepHeading } from '@/features/auth/StepHeading';

export const metadata: Metadata = {
  title: 'Forgot your password?',
  description: 'Get a link to choose a new password for your DOTMEDIXA account.',
};

export default function Page() {
  return (
    <>
      <StepHeading>Forgot your password?</StepHeading>
      <p className="mt-3 text-muted">Enter your email address and we will send you a link to choose a new one.</p>
      <EmailLinkForm purpose="reset" />
      <Link href="/login" className="text-link mt-6 inline-flex min-h-11 items-center">
        Back to sign in
      </Link>
    </>
  );
}
