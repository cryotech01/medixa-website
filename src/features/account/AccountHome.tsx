'use client';

import { CheckCircle, MinusCircle } from '@phosphor-icons/react/dist/ssr';

import { DocumentLink } from '@/components/ui/DocumentLink';
import { Notice } from '@/components/ui/Notice';
import { useSession } from '@/lib/session/useSession';

/**
 * The first signed-in page (UI brief §9): the band of the public inner pages, then two cards. It shows only what the API
 * returns. Slice W3 adds the context switcher, notifications and account settings here.
 */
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
  const statuses = [
    ['Email address', user.emailVerified, user.emailVerified ? 'Confirmed' : 'Not confirmed'],
    ['Mobile number', user.phoneConfirmed, user.phoneConfirmed ? 'Confirmed' : 'Not confirmed'],
    ['Two-factor sign-in', user.twoFactorEnabled, user.twoFactorEnabled ? 'On' : 'Off'],
  ] as const;

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-divider bg-linear-to-b from-primary-soft to-surface">
        <div aria-hidden="true" className="blueprint absolute inset-0 -z-10" />
        <div className="container-page step-in py-10 sm:py-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary">Your account</p>
            <h1 className="mt-3 break-words text-[clamp(1.875rem,5vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
              Hello, {user.fullName}
            </h1>
            <span aria-hidden="true" className="mt-5 block h-1 w-12 origin-left animate-draw rounded-full bg-accent" />
          </div>
        </div>
      </section>

      <div className="container-page step-in space-y-6 py-8 sm:py-12">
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
        <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <section aria-labelledby="details-heading" className="rounded-lg border border-divider bg-surface">
            <h2 id="details-heading" className="border-b border-divider px-5 py-4 text-lg font-semibold sm:px-6">
              Your details
            </h2>
            <dl className="divide-y divide-divider">
              {details.map(([name, value]) => (
                <div key={name} className="gap-4 px-5 py-4 sm:flex sm:px-6">
                  <dt className="text-muted sm:w-40 sm:shrink-0">{name}</dt>
                  <dd className="min-w-0 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="status-heading" className="rounded-lg border border-divider bg-surface">
            <h2 id="status-heading" className="border-b border-divider px-5 py-4 text-lg font-semibold sm:px-6">
              Account status
            </h2>
            <dl className="divide-y divide-divider">
              {statuses.map(([name, done, words]) => (
                <div
                  key={name}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 sm:px-6"
                >
                  <dt>{name}</dt>
                  <dd
                    className={`inline-flex items-center gap-2 font-semibold ${done ? 'text-success' : 'text-muted'}`}
                  >
                    {done ? (
                      <CheckCircle aria-hidden="true" size={20} weight="bold" />
                    ) : (
                      <MinusCircle aria-hidden="true" size={20} weight="bold" />
                    )}
                    {words}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
