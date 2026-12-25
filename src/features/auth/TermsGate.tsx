'use client';

import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { call } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { api, updateUser } from '@/lib/session/session';

import { Step } from '@/components/ui/Step';

interface Terms {
  version: string;
  url: string;
}

/** Shown instead of the app until the person accepts the current terms, whenever the API asks for it (C10). */
export function TermsGate() {
  const [terms, setTerms] = useState<Terms>();
  const [problem, setProblem] = useState<string>();
  const [pending, setPending] = useState(false);

  const load = useCallback(
    () =>
      call(api.GET('/api/v1/terms')).then(
        ({ data }) => {
          setProblem(undefined);
          setTerms(data);
        },
        (error: unknown) => setProblem(errorMessage(error)),
      ),
    [],
  );
  useEffect(() => void load(), [load]);

  const accept = async (version: string) => {
    setPending(true);
    setProblem(undefined);
    try {
      const { data } = await call(api.POST('/api/v1/me/terms-acceptance', { body: { version } }));
      updateUser(data);
    } catch (error) {
      setProblem(errorMessage(error));
      setPending(false);
      // The terms may have changed again while this page was open.
      void call(api.GET('/api/v1/terms')).then(
        ({ data }) => setTerms(data),
        () => undefined,
      );
    }
  };

  return (
    <Step takeFocus title="Our terms of use have changed" lead={<p>Please read and accept them to continue.</p>}>
      <div className="mt-6 space-y-6">
        {terms ? (
          <p>
            <a
              href={terms.url}
              target="_blank"
              rel="noreferrer"
              className="text-link inline-flex min-h-11 items-center"
            >
              Read the terms of use<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null}
        {problem ? <Notice kind="error">{problem}</Notice> : null}
        {terms ? (
          <Button onClick={() => void accept(terms.version)} pending={pending} pendingLabel="Saving…">
            I accept the terms of use
          </Button>
        ) : problem ? (
          <Button onClick={() => void load()}>Try again</Button>
        ) : null}
      </div>
    </Step>
  );
}
