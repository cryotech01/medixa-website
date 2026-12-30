import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import { fileForm } from '@/components/app/PhotoPanel';
import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { api } from '@/lib/session/session';

type Data<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': { data: infer D } } } } };
}
  ? D
  : never;
type Sent<P extends keyof paths, M extends 'post' | 'patch'> = paths[P] extends {
  [K in M]: { requestBody: { content: { 'application/json': infer B } } };
}
  ? B
  : never;

/** One job, with links to its photos. */
export type Job = Data<'/api/v1/organizations/{orgId}/jobs/{jobId}'>;
export type JobRow = Data<'/api/v1/organizations/{orgId}/jobs'>[number];
export type JobResponse = Data<'/api/v1/organizations/{orgId}/jobs/{jobId}/responses'>[number];
export type Quote = JobResponse['quote'];
export type Assignment = Data<'/api/v1/organizations/{orgId}/jobs/{jobId}/assignments'>[number];
export type HistoryEntry = Data<'/api/v1/organizations/{orgId}/jobs/{jobId}/history'>[number];
export type JobType = Data<'/api/v1/catalog/job-types'>[number];
type NewJob = Sent<'/api/v1/organizations/{orgId}/jobs', 'post'>;
export type TypedEquipment = NonNullable<NewJob['equipment']>;
type JobChanges = Sent<'/api/v1/organizations/{orgId}/jobs/{jobId}', 'patch'>;
type Outcome = Sent<'/api/v1/organizations/{orgId}/jobs/{jobId}/close', 'post'>;
type Feedback = Sent<'/api/v1/organizations/{orgId}/jobs/{jobId}/assignments/{assignmentId}/feedback', 'post'>;

/** Whose jobs: an organization's, or (null) the requests an engineer posted for their own work. */
export type Owner = string | null;

const PAGE_SIZE = 20;
const MAX_PAGE = 50;
/** Photo links work for 15 minutes, so an open page asks for new ones before that. */
const PHOTO_LINKS_MS = 12 * 60_000;
const NEWS_MS = 60_000;
const MESSAGES_MS = 20_000;

/** The part of the address that keeps the workspace (design §2, C12). */
export const ownerQuery = (owner: Owner) => (owner ? `org=${owner}` : 'as=professional');
export const jobsPath = (owner: Owner) => `/app/jobs?${ownerQuery(owner)}`;
export const jobPath = (owner: Owner, jobId: string) => `/app/jobs/view?${ownerQuery(owner)}&id=${jobId}`;
export const responsePath = (owner: Owner, jobId: string, responseId: string) =>
  `/app/jobs/response?${ownerQuery(owner)}&id=${jobId}&response=${responseId}`;

/** The same calls under both addresses of the API. Its answers have the same shape. */
export function jobCalls(orgId: Owner) {
  const own = <T extends object>(path: T) => ({ params: { path } });
  return {
    list: (query: { limit: number; cursor?: string; status?: Job['status']; postedBy?: string }) => {
      if (orgId) return call(api.GET('/api/v1/organizations/{orgId}/jobs', { params: { path: { orgId }, query } }));
      const requests = { ...query };
      delete requests.postedBy;
      return call(api.GET('/api/v1/professional/requests', { params: { query: requests } }));
    },
    get: (jobId: string) =>
      orgId
        ? call(api.GET('/api/v1/organizations/{orgId}/jobs/{jobId}', own({ orgId, jobId })))
        : call(api.GET('/api/v1/professional/requests/{jobId}', own({ jobId }))),
    post: (body: NewJob) => {
      if (orgId) return call(api.POST('/api/v1/organizations/{orgId}/jobs', { params: { path: { orgId } }, body }));
      // Only organizations have a register to choose a machine from.
      const { equipment, ...request } = body;
      if (!equipment) throw new Error('A request needs its equipment');
      delete request.equipmentId;
      return call(api.POST('/api/v1/professional/requests', { body: { ...request, equipment } }));
    },
    change: (jobId: string, body: JobChanges) => {
      if (orgId) {
        return call(api.PATCH('/api/v1/organizations/{orgId}/jobs/{jobId}', { ...own({ orgId, jobId }), body }));
      }
      const request = { ...body };
      delete request.equipmentId;
      return call(api.PATCH('/api/v1/professional/requests/{jobId}', { ...own({ jobId }), body: request }));
    },
    cancel: (jobId: string, reason: string) => {
      const body = reason ? { reason } : {};
      return orgId
        ? call(api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/cancel', { ...own({ orgId, jobId }), body }))
        : call(api.POST('/api/v1/professional/requests/{jobId}/cancel', { ...own({ jobId }), body }));
    },
    history: (jobId: string) =>
      orgId
        ? call(api.GET('/api/v1/organizations/{orgId}/jobs/{jobId}/history', own({ orgId, jobId })))
        : call(api.GET('/api/v1/professional/requests/{jobId}/history', own({ jobId }))),
    addPhoto: (jobId: string, file: File) => {
      const upload = { body: { file: '' }, bodySerializer: () => fileForm(file) };
      return orgId
        ? call(api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/photos', { ...own({ orgId, jobId }), ...upload }))
        : call(api.POST('/api/v1/professional/requests/{jobId}/photos', { ...own({ jobId }), ...upload }));
    },
    removePhoto: (jobId: string, photoId: string) =>
      orgId
        ? call(
            api.DELETE('/api/v1/organizations/{orgId}/jobs/{jobId}/photos/{photoId}', own({ orgId, jobId, photoId })),
          )
        : call(api.DELETE('/api/v1/professional/requests/{jobId}/photos/{photoId}', own({ jobId, photoId }))),
    responses: (jobId: string, cursor: string | null) => {
      const query = { limit: MAX_PAGE, ...(cursor ? { cursor } : {}) };
      return orgId
        ? call(
            api.GET('/api/v1/organizations/{orgId}/jobs/{jobId}/responses', {
              params: { path: { orgId, jobId }, query },
            }),
          )
        : call(api.GET('/api/v1/professional/requests/{jobId}/responses', { params: { path: { jobId }, query } }));
    },
    profile: (jobId: string, responseId: string) =>
      orgId
        ? call(
            api.GET(
              '/api/v1/organizations/{orgId}/jobs/{jobId}/responses/{responseId}/professional',
              own({ orgId, jobId, responseId }),
            ),
          )
        : call(
            api.GET(
              '/api/v1/professional/requests/{jobId}/responses/{responseId}/professional',
              own({ jobId, responseId }),
            ),
          ),
    messages: (jobId: string, responseId: string) =>
      orgId
        ? call(
            api.GET(
              '/api/v1/organizations/{orgId}/jobs/{jobId}/responses/{responseId}/messages',
              own({ orgId, jobId, responseId }),
            ),
          )
        : call(
            api.GET(
              '/api/v1/professional/requests/{jobId}/responses/{responseId}/messages',
              own({ jobId, responseId }),
            ),
          ),
    write: (jobId: string, responseId: string, text: string) => {
      const body = { body: text };
      return orgId
        ? call(
            api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/responses/{responseId}/messages', {
              ...own({ orgId, jobId, responseId }),
              body,
            }),
          )
        : call(
            api.POST('/api/v1/professional/requests/{jobId}/responses/{responseId}/messages', {
              ...own({ jobId, responseId }),
              body,
            }),
          );
    },
    choose: (jobId: string, responseId: string) => {
      const body = { responseId };
      return orgId
        ? call(api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/selection', { ...own({ orgId, jobId }), body }))
        : call(api.POST('/api/v1/professional/requests/{jobId}/selection', { ...own({ jobId }), body }));
    },
    takeChoiceBack: (jobId: string, reason: string) => {
      const body = reason ? { reason } : {};
      return orgId
        ? call(
            api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/selection/withdraw', {
              ...own({ orgId, jobId }),
              body,
            }),
          )
        : call(api.POST('/api/v1/professional/requests/{jobId}/selection/withdraw', { ...own({ jobId }), body }));
    },
    assignments: (jobId: string) =>
      orgId
        ? call(api.GET('/api/v1/organizations/{orgId}/jobs/{jobId}/assignments', own({ orgId, jobId })))
        : call(api.GET('/api/v1/professional/requests/{jobId}/assignments', own({ jobId }))),
    notTaken: (jobId: string, assignmentId: string, reason: string) => {
      const body = reason ? { reason } : {};
      return orgId
        ? call(
            api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/assignments/{assignmentId}/not-taken', {
              ...own({ orgId, jobId, assignmentId }),
              body,
            }),
          )
        : call(
            api.POST('/api/v1/professional/requests/{jobId}/assignments/{assignmentId}/not-taken', {
              ...own({ jobId, assignmentId }),
              body,
            }),
          );
    },
    close: (jobId: string, body: Outcome) =>
      orgId
        ? call(api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/close', { ...own({ orgId, jobId }), body }))
        : call(api.POST('/api/v1/professional/requests/{jobId}/close', { ...own({ jobId }), body })),
    feedback: (jobId: string, assignmentId: string, body: Feedback) =>
      orgId
        ? call(
            api.POST('/api/v1/organizations/{orgId}/jobs/{jobId}/assignments/{assignmentId}/feedback', {
              ...own({ orgId, jobId, assignmentId }),
              body,
            }),
          )
        : call(
            api.POST('/api/v1/professional/requests/{jobId}/assignments/{assignmentId}/feedback', {
              ...own({ jobId, assignmentId }),
              body,
            }),
          ),
  };
}

const key = (owner: Owner, ...part: string[]) => ['jobs', owner ?? 'requests', ...part];

export function useJobs(owner: Owner, filter: { status?: Job['status']; postedBy?: string }, enabled = true) {
  return useInfiniteQuery({
    enabled,
    queryKey: key(owner, 'list', filter.status ?? '', filter.postedBy ?? ''),
    queryFn: ({ pageParam }) =>
      jobCalls(owner).list({ limit: PAGE_SIZE, ...filter, ...(pageParam ? { cursor: pageParam } : {}) }),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
}

export function useJob(owner: Owner, jobId: string) {
  return useQuery({
    queryKey: key(owner, 'job', jobId),
    queryFn: () =>
      jobCalls(owner)
        .get(jobId)
        .then((answer) => answer.data),
    refetchInterval: PHOTO_LINKS_MS,
  });
}

/** Asked for every minute: it also tells an open page that someone else moved the job on. */
export function useJobHistory(owner: Owner, jobId: string) {
  return useQuery({
    queryKey: key(owner, 'job', jobId, 'history'),
    queryFn: () =>
      jobCalls(owner)
        .history(jobId)
        .then((answer) => answer.data),
    refetchInterval: NEWS_MS,
  });
}

/** Every response that can be chosen now, oldest first. */
export function useResponses(owner: Owner, jobId: string) {
  return useQuery({
    queryKey: key(owner, 'job', jobId, 'responses'),
    queryFn: async () => {
      const responses: JobResponse[] = [];
      let cursor: string | null = null;
      do {
        const page: Awaited<ReturnType<ReturnType<typeof jobCalls>['responses']>> = await jobCalls(owner).responses(
          jobId,
          cursor,
        );
        responses.push(...page.data);
        cursor = page.meta.nextCursor;
      } while (cursor);
      return responses;
    },
    refetchInterval: NEWS_MS,
  });
}

export function useResponderProfile(owner: Owner, jobId: string, responseId: string) {
  return useQuery({
    queryKey: key(owner, 'job', jobId, 'profile', responseId),
    queryFn: () =>
      jobCalls(owner)
        .profile(jobId, responseId)
        .then((answer) => answer.data),
  });
}

const messagesKey = (owner: Owner, jobId: string, responseId: string) =>
  key(owner, 'job', jobId, 'messages', responseId);

export function useMessages(owner: Owner, jobId: string, responseId: string) {
  return useQuery({
    queryKey: messagesKey(owner, jobId, responseId),
    queryFn: () =>
      jobCalls(owner)
        .messages(jobId, responseId)
        .then((answer) => answer.data),
    refetchInterval: MESSAGES_MS,
  });
}

export function useAssignments(owner: Owner, jobId: string) {
  return useQuery({
    queryKey: key(owner, 'job', jobId, 'assignments'),
    queryFn: () =>
      jobCalls(owner)
        .assignments(jobId)
        .then((answer) => answer.data),
    refetchInterval: NEWS_MS,
  });
}

export function useJobTypes() {
  return useQuery({
    queryKey: ['job-types'],
    queryFn: () => call(api.GET('/api/v1/catalog/job-types')).then((answer) => answer.data),
    staleTime: 10 * 60_000,
  });
}

/** Asks again for what a change touched; the promise ends when the open page shows it. */
export function useRefreshJobs(owner: Owner) {
  const client = useQueryClient();
  return () => {
    // The first job of an organization starts its verification, and a machine's history lists its jobs.
    void client.invalidateQueries({ queryKey: ['contexts'] });
    if (owner) void client.invalidateQueries({ queryKey: ['equipment', owner] });
    return client.invalidateQueries({ queryKey: key(owner) });
  };
}

/** Puts an answer that carries the whole thing on the screen at once. */
export function useShowJob(owner: Owner) {
  const client = useQueryClient();
  return {
    job: (job: Job) => client.setQueryData(key(owner, 'job', job.id), job),
    messages: (jobId: string, responseId: string, thread: NonNullable<ReturnType<typeof useMessages>['data']>) =>
      client.setQueryData(messagesKey(owner, jobId, responseId), thread),
  };
}
