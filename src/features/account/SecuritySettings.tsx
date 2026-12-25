'use client';

import { PageBand } from '@/components/app/PageBand';
import { Panel } from '@/components/app/Panel';
import { useSession } from '@/lib/session/useSession';

import { DevicesPanel } from './DevicesPanel';
import { Editable } from './Editable';
import { PasswordForm } from './PasswordForm';
import { TwoFactorPanel } from './TwoFactorPanel';

export function SecuritySettings() {
  const session = useSession();
  if (session.status !== 'signedIn') return null;
  const { user } = session;
  return (
    <>
      <PageBand title="Security" lead="Your password, two-factor sign-in and the devices that use your account." />
      <div className="container-page grid items-start gap-6 py-8 sm:py-12 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <Panel title="Password">
            <Editable label="Password" value="••••••••••">
              {(close) => <PasswordForm twoFactor={user.twoFactorEnabled} close={close} />}
            </Editable>
          </Panel>
          <TwoFactorPanel user={user} />
        </div>
        <DevicesPanel />
      </div>
    </>
  );
}
