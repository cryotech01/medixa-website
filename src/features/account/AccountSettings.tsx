'use client';

import { PageBand } from '@/components/app/PageBand';
import { Panel } from '@/components/app/Panel';
import { formatDate } from '@/lib/format/dates';
import { useSession } from '@/lib/session/useSession';

import { EmailForm, NameForm, PhoneForm } from './DetailForms';
import { Editable } from './Editable';
import { PhotoForm } from './PhotoForm';

export function AccountSettings() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { user } = session;
  return (
    <>
      <PageBand title="Account" lead="Your photo and your contact details." />
      <div className="container-page grid items-start gap-6 py-8 sm:py-12 lg:grid-cols-[3fr_2fr]">
        <Panel title="Your details">
          <div className="divide-y divide-divider">
            <Editable label="Name" value={user.fullName}>
              {(close) => <NameForm user={user} close={close} />}
            </Editable>
            <Editable
              label="Email address"
              value={user.email}
              note={user.emailVerified ? 'Confirmed' : 'Not confirmed'}
            >
              {(close) => <EmailForm user={user} close={close} />}
            </Editable>
            <Editable
              label="Mobile number"
              value={user.phone}
              note={
                user.phoneConfirmed
                  ? 'Confirmed by our team'
                  : 'Not confirmed. Our team confirms it when they call you. Other users never see it.'
              }
            >
              {(close) => <PhoneForm user={user} close={close} />}
            </Editable>
            <dl className="grid gap-4 px-5 py-4 sm:grid-cols-2 sm:px-6">
              <div>
                <dt className="text-sm text-muted">DOTMEDIXA ID</dt>
                <dd className="mt-0.5 font-medium">{user.medixaId}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Member since</dt>
                <dd className="mt-0.5 font-medium">{formatDate(user.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </Panel>
        <Panel title="Profile photo">
          <PhotoForm user={user} />
        </Panel>
      </div>
    </>
  );
}
