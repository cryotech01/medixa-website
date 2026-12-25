'use client';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { useSession } from '@/lib/session/useSession';

/** The first signed-in page. Slice W3 adds the context switcher, notifications and account settings here. */
export function AccountHome() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { user } = session;
  const details = [
    ['Name', user.fullName],
    ['Email address', user.email],
    ['Mobile number', user.phone],
    ['DOTMEDIXA ID', user.medixaId],
  ] as const;

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="break-words text-[clamp(1.625rem,5vw,2.125rem)] font-bold">Hello, {user.fullName}</h1>
      {user.emailVerified ? null : (
        <Notice kind="info">
          <p>
            Your email address is not confirmed yet. Open the link we sent to{' '}
            <strong className="break-all">{user.email}</strong>.
          </p>
          <DocumentLink href="/verify-email" className="text-link mt-1 inline-flex min-h-11 items-center">
            Send the link again
          </DocumentLink>
        </Notice>
      )}
      <section aria-labelledby="account-heading">
        <h2 id="account-heading" className="text-xl font-semibold">
          Your account
        </h2>
        <dl className="mt-4 divide-y divide-divider rounded-lg border border-divider">
          {details.map(([name, value]) => (
            <div key={name} className="gap-4 px-5 py-4 sm:flex">
              <dt className="text-muted sm:w-40 sm:shrink-0">{name}</dt>
              <dd className="min-w-0 break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
