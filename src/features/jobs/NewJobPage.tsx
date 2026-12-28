'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { Panel } from '@/components/app/Panel';
import { Notice } from '@/components/ui/Notice';

import { JobForm } from './JobForm';
import { JobsLayout, type Requester } from './JobsLayout';
import { jobPath, jobsPath, useRefreshJobs } from './queries';

export function NewJobPage() {
  return (
    <JobsLayout
      forOrganization={{
        title: 'Post a job',
        lead: 'Free for hospitals and centres. You can add photos in the next step.',
      }}
      forEngineer={{
        title: 'Post a request',
        lead: 'For a helper or a specialist. You can add photos in the next step.',
      }}
    >
      {(requester) =>
        requester.mayPost ? (
          <NewJob key={requester.owner} requester={requester} />
        ) : (
          <Notice kind="info">
            {requester.owner
              ? 'You cannot post jobs for this organization at the moment.'
              : 'You can post requests once our team has verified you as a service engineer.'}
          </Notice>
        )
      }
    </JobsLayout>
  );
}

function NewJob({ requester: { owner } }: { requester: Requester }) {
  const router = useRouter();
  const machineId = useSearchParams().get('machine') ?? '';
  const refresh = useRefreshJobs(owner);
  return (
    <Panel
      title="About the work"
      lead="Engineers see the machine, the fault, the city and the urgency, never your name."
    >
      <JobForm
        owner={owner}
        machineId={machineId}
        onCancel={() => router.push(jobsPath(owner))}
        onSaved={(jobId) => {
          void refresh();
          router.push(jobPath(owner, jobId));
        }}
      />
    </Panel>
  );
}
