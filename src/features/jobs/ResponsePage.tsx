'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { Facts } from '@/components/app/Facts';
import { ListState } from '@/components/app/ListState';
import { Panel } from '@/components/app/Panel';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Notice } from '@/components/ui/Notice';
import { StatusLabel } from '@/components/ui/StatusLabel';
import { cityName } from '@/features/account/useContexts';
import { capabilityName } from '@/features/professional/queries';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/format/dates';

import { isId } from './JobPage';
import { JobsLayout, type Requester } from './JobsLayout';
import { Messages } from './Messages';
import { quoteText } from './names';
import {
  jobCalls,
  jobPath,
  useJob,
  useRefreshJobs,
  useResponderProfile,
  useResponses,
  type Job,
  type JobResponse,
  type Owner,
} from './queries';

export function ResponsePage() {
  const address = useSearchParams();
  const [jobId, responseId] = [address.get('id'), address.get('response')];
  const heading = { title: 'Response', lead: 'The charge, the profile, and your questions before you choose.' };
  return (
    <JobsLayout forOrganization={heading} forEngineer={heading}>
      {(requester) =>
        isId(jobId) && isId(responseId) ? (
          <Loaded key={responseId} requester={requester} jobId={jobId} responseId={responseId} />
        ) : (
          <Notice kind="info">This response does not exist.</Notice>
        )
      }
    </JobsLayout>
  );
}

function Loaded({ requester, jobId, responseId }: { requester: Requester; jobId: string; responseId: string }) {
  const { owner } = requester;
  const job = useJob(owner, jobId);
  const responses = useResponses(owner, jobId);
  if (!job.data || !responses.data) {
    return (
      <div className="rounded-lg border border-divider">
        <ListState
          error={job.error ?? responses.error}
          onRetry={() => Promise.all([job.refetch(), responses.refetch()])}
        />
      </div>
    );
  }
  // Only responses that can be chosen now are listed; the messages of the others stay readable.
  const response = responses.data.find(({ id }) => id === responseId);
  return (
    <>
      <Link href={jobPath(owner, jobId)} className="text-link inline-flex min-h-11 max-w-full items-center">
        <span className="min-w-0 break-words">Back to “{job.data.title}”</span>
      </Link>
      {response ? (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Offer response={response} job={job.data} requester={requester} />
          <Profile owner={owner} jobId={jobId} responseId={responseId} />
        </div>
      ) : (
        <Notice kind="info">This response cannot be chosen now. You can still read its messages.</Notice>
      )}
      <Messages
        owner={owner}
        jobId={jobId}
        responseId={responseId}
        mayWrite={response !== undefined && requester.mayManage(job.data)}
      />
    </>
  );
}

function Offer({ response, job, requester }: { response: JobResponse; job: Job; requester: Requester }) {
  const { owner } = requester;
  const router = useRouter();
  const refresh = useRefreshJobs(owner);
  const choose = useMutation({
    mutationFn: () => jobCalls(owner).choose(job.id, response.id),
    onSuccess: () => {
      void refresh();
      router.push(jobPath(owner, job.id));
    },
  });
  const { quote, availability, quoteHistory } = response;
  const { amount, meaning } = quoteText(quote);
  const mayChoose = job.status === 'OPEN' && !job.pausedAt && !job.hidden && requester.mayManage(job);
  return (
    <Panel title="The offer" lead={`Sent on ${formatDate(response.respondedAt)}`}>
      <div className="border-b border-divider px-5 py-5 sm:px-6">
        <p className="break-words text-2xl font-bold">{amount}</p>
        <p className="text-muted">{meaning}</p>
      </div>
      <Facts
        facts={[
          ['Available from', formatDateTime(availability.earliestAt)],
          ...(availability.note ? ([['About the time', availability.note]] as const) : []),
          ...(quote.includes ? ([['The charge includes', quote.includes]] as const) : []),
          ...(response.message ? ([['Message', response.message]] as const) : []),
          ...(quoteHistory.length > 0
            ? ([
                [
                  'Earlier charges',
                  quoteHistory
                    .map((entry) => `${quoteText(entry.quote).amount}, until ${formatDate(entry.changedAt)}`)
                    .join('\n'),
                ],
              ] as const)
            : []),
        ]}
      />
      {mayChoose ? (
        <div className="space-y-4 border-t border-divider px-5 py-5 sm:px-6">
          <p>
            Choosing costs nothing. Our coordinator then introduces both of you by phone, and you agree the work and the
            payment directly.
          </p>
          {choose.error ? <Notice kind="error">{errorMessage(choose.error)}</Notice> : null}
          <ConfirmButton
            question={`Choose this ${capabilityName[response.respondedAs].toLowerCase()} for ${amount}? The messages of all responses then close.`}
            confirmLabel="Yes, choose"
            confirmVariant="primary"
            pending={choose.isPending || choose.isSuccess}
            pendingLabel="Choosing…"
            onConfirm={() => choose.mutate()}
          >
            Choose this engineer
          </ConfirmButton>
        </div>
      ) : null}
    </Panel>
  );
}

function Profile({ owner, jobId, responseId }: { owner: Owner; jobId: string; responseId: string }) {
  const { data: profile, error, refetch } = useResponderProfile(owner, jobId, responseId);
  return (
    <Panel title="The profile" lead="Checked by our team. The name follows with the introduction.">
      {!profile ? (
        <ListState error={error} onRetry={refetch} />
      ) : (
        <>
          <ul className="space-y-2 border-b border-divider px-5 py-4 sm:px-6">
            {profile.verifiedCapabilities.map((capability) => (
              <li key={capability}>
                <StatusLabel look="good">{`Verified ${capabilityName[capability].toLowerCase()}`}</StatusLabel>
              </li>
            ))}
          </ul>
          <Facts
            facts={[
              ...(profile.headline ? ([['In short', profile.headline]] as const) : []),
              ['Experience', `${profile.experienceYears} ${profile.experienceYears === 1 ? 'year' : 'years'}`],
              ['Jobs done through DOTMEDIXA', String(profile.jobsCompleted)],
              ['Special skills', profile.specializations.join(', ')],
              ['Cities', profile.serviceCities.map((city) => cityName[city]).join(', ')],
              ...(profile.bio ? ([['About the work', profile.bio]] as const) : []),
            ]}
          />
        </>
      )}
    </Panel>
  );
}
