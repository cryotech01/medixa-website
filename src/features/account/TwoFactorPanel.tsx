'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from '@/lib/forms/zod';

import { Panel } from '@/components/app/Panel';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { showApiErrors } from '@/lib/forms/api-errors';
import { secondFactor, totpCode } from '@/lib/forms/fields';
import { api, updateUser, withNewTokens, type User } from '@/lib/session/session';

import { Editable } from './Editable';
import { ReauthFields, reauthShape, showReauthErrors } from './reauth';
import { RecoveryCodes } from './RecoveryCodes';

interface Setup {
  secret: string;
  otpauthUri: string;
}

/** Two-factor sign-in: turn on (password, key, first code, recovery codes), new recovery codes, turn off. */
export function TwoFactorPanel({ user }: { user: User }) {
  const [setup, setSetup] = useState<Setup>();
  const [codes, setCodes] = useState<string[]>();
  const [done, setDone] = useState<string>();

  if (codes) {
    return (
      <Panel title="Two-factor sign-in">
        <div className="p-5 sm:p-6">
          <RecoveryCodes
            codes={codes}
            onDone={() => {
              setCodes(undefined);
              setDone(
                'Two-factor sign-in is on, and your recovery codes are ready. Your other devices were signed out.',
              );
            }}
          />
        </div>
      </Panel>
    );
  }

  const showCodes = (next: string[]) => {
    setSetup(undefined);
    setDone(undefined);
    setCodes(next);
  };

  return (
    <Panel
      title="Two-factor sign-in"
      lead="Besides your password, signing in asks for a code from an app on your phone. A stolen password is then not enough."
    >
      {done ? (
        <div className="px-5 pt-5 sm:px-6">
          <Notice kind="success">{done}</Notice>
        </div>
      ) : null}
      {user.twoFactorEnabled ? (
        <div className="divide-y divide-divider">
          <Editable label="Two-factor sign-in" value="On" action="Turn off">
            {(close) => (
              <ReauthForm
                user={user}
                label="Turn off two-factor sign-in"
                send={async (body) => {
                  await withNewTokens(() => call(api.POST('/api/v1/auth/mfa/totp/disable', { body })));
                  setDone(undefined);
                  close();
                  updateUser({ ...user, twoFactorEnabled: false });
                }}
              />
            )}
          </Editable>
          <Editable label="Recovery codes" value="For when you do not have your phone" action="Get new codes">
            {() => (
              <ReauthForm
                user={user}
                label="Replace my recovery codes"
                note="Your old codes stop working."
                send={async (body) => {
                  const data = await withNewTokens(() => call(api.POST('/api/v1/auth/mfa/recovery-codes', { body })));
                  showCodes(data.recoveryCodes);
                }}
              />
            )}
          </Editable>
        </div>
      ) : setup ? (
        <EnableForm
          setup={setup}
          onCancel={() => setSetup(undefined)}
          onEnabled={(next) => {
            showCodes(next);
            updateUser({ ...user, twoFactorEnabled: true });
          }}
        />
      ) : (
        <Editable label="Two-factor sign-in" value="Off" action="Turn on">
          {() => (
            <ReauthForm
              user={user}
              label="Continue"
              note="You need an authenticator app, such as Google Authenticator, Microsoft Authenticator or 2FAS."
              send={async ({ currentPassword }) => {
                const { data } = await call(api.POST('/api/v1/auth/mfa/totp/setup', { body: { currentPassword } }));
                setSetup(data);
              }}
            />
          )}
        </Editable>
      )}
    </Panel>
  );
}

/** Password, and a code when two-factor sign-in is on, before a change. */
function ReauthForm({
  user,
  label,
  note,
  send,
}: {
  user: User;
  label: string;
  note?: string;
  send: (body: { currentPassword: string; code?: string; recoveryCode?: string }) => Promise<void>;
}) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object(reauthShape(user.twoFactorEnabled))),
  });
  useEffect(() => setFocus('currentPassword'), [setFocus]);

  const submit = handleSubmit(async ({ currentPassword, code }) => {
    setProblem(undefined);
    try {
      await send({ currentPassword, ...secondFactor(code) });
    } catch (error) {
      setProblem(showReauthErrors(error, setError));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="space-y-5">
      {note ? <p className="text-muted">{note}</p> : null}
      <ReauthFields
        twoFactor={user.twoFactorEnabled}
        password={register('currentPassword')}
        code={register('code')}
        errors={formState.errors}
      />
      {problem ? <Notice kind="error">{problem}</Notice> : null}
      <Button type="submit" pending={formState.isSubmitting} pendingLabel="One moment…">
        {label}
      </Button>
    </form>
  );
}

function EnableForm({
  setup,
  onCancel,
  onEnabled,
}: {
  setup: Setup;
  onCancel: () => void;
  onEnabled: (recoveryCodes: string[]) => void;
}) {
  const [problem, setProblem] = useState<string>();
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(z.object({ code: totpCode })),
  });
  useEffect(() => setFocus('code'), [setFocus]);

  const submit = handleSubmit(async (body) => {
    setProblem(undefined);
    try {
      const data = await withNewTokens(() => call(api.POST('/api/v1/auth/mfa/totp/enable', { body })));
      onEnabled(data.recoveryCodes);
    } catch (error) {
      setProblem(showApiErrors(error, setError, { code: 'code' }));
    }
  });

  return (
    <form method="post" noValidate onSubmit={submit} className="message-in space-y-6 p-5 sm:p-6">
      <ol className="list-decimal space-y-5 pl-5 marker:font-semibold marker:text-primary">
        <li>
          {/* A phone cannot scan its own screen, so it gets the link and the key only. */}
          <div className="hidden sm:block">
            <p>Scan this code with your authenticator app:</p>
            <div className="my-4 inline-block rounded-md border border-divider bg-white p-2">
              {/* Drawn here, in the browser: the key in it goes to nobody else. */}
              <QRCodeSVG
                value={setup.otpauthUri}
                size={184}
                marginSize={4}
                title="QR code for your authenticator app"
              />
            </div>
            <p>If you cannot scan it:</p>
          </div>
          <p className="sm:hidden">Add DOTMEDIXA to your authenticator app. On this phone:</p>
          <a href={setup.otpauthUri} className="text-link inline-flex min-h-11 items-center">
            Open my authenticator app
          </a>
          <p>Or choose “Enter a setup key” in the app and type this key:</p>
          <p className="mt-2 break-all rounded-md border border-divider bg-surface-alt p-3 font-mono text-lg font-semibold">
            {setup.secret.match(/.{1,4}/g)?.join(' ')}
          </p>
        </li>
        <li>Type the 6-digit code the app shows.</li>
      </ol>
      <div className="max-w-md space-y-5">
        <Field
          label="6-digit code"
          code
          inputMode="numeric"
          autoComplete="one-time-code"
          error={formState.errors.code?.message}
          {...register('code')}
        />
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" pending={formState.isSubmitting} pendingLabel="Checking…">
            Turn on
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
