import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Thread } from '@/components/app/MessageThread';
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

export type FeedFilter = Omit<
  NonNullable<paths['/api/v1/professional/jobs/feed']['get']['parameters']['query']>,
  'limit' | 'cursor'
>;
export type FeedRow = Data<'/api/v1/professional/jobs/feed'>[number];
export type FeedJob = Data<'/api/v1/professional/jobs/{jobId}'>;
export type MyResponse = Data<'/api/v1/professional/responses/{responseId}'>;
export type Assignment = Data<'/api/v1/professional/assignments/{assignmentId}'>;
export type NewResponse = Sent<'/api/v1/professional/jobs/{jobId}/responses', 'post'>;
export type NewReport = Sent<'/api/v1/professional/assignments/{assignmentId}/completion-report', 'post'>;
type Feedback = Sent<'/api/v1/professional/assignments/{assignmentId}/feedback', 'post'>;
export type ResponseChanges = Sent<'/api/v1/professional/responses/{responseId}', 'patch'>;

const PAGE_SIZE = 20;
const MAX_PAGE = 50;
/**
 * Every job listed and every job opened counts against a daily quota (ADR-053), so these answers are kept and never
 * asked for in the background. Photo links work for 15 minutes; a job looked at again after 12 is asked for anew.
 */
const QUOTA_MS = 12 * 60_000;
const counted = {
  staleTime: QUOTA_MS,
  gcTime: QUOTA_MS,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;
const NEWS_MS = 60_000;
const MESSAGES_MS = 20_000;

/** Keeps the engineer's workspace in the address (design §2, C12). */
export const WORK_QUERY = '?as=professional';
export const FEED_PATH = `/app/work${WORK_QUERY}`;
export const RESPONSES_PATH = `/app/work/responses${WORK_QUERY}`;
export const ASSIGNMENTS_PATH = `/app/work/assignments${WORK_QUERY}`;
export const feedJobPath = (id: string) => `/app/work/job${WORK_QUERY}&id=${id}`;
export const myResponsePath = (id: string) => `/app/work/response${WORK_QUERY}&id=${id}`;
export const assignmentPath = (id: string) => `/app/work/assignment${WORK_QUERY}&id=${id}`;

const FEED = ['work', 'feed'];
const RESPONSES = ['work', 'responses'];
const ASSIGNMENTS = ['work', 'assignments'];
const CONNECTS = ['work', 'connects'];
const jobKey = (id: string) => ['work', 'job', id];
const responseKey = (id: string) => [...RESPONSES, 'one', id];
const messagesKey = (id: string) => [...responseKey(id), 'messages'];

const response = (responseId: string) => ({ params: { path: { responseId } } });
const assignment = (assignmentId: string) => ({ params: { path: { assignmentId } } });

export const workCalls = {
  respond: (jobId: string, body: NewResponse) =>
    call(api.POST('/api/v1/professional/jobs/{jobId}/responses', { params: { path: { jobId } }, body })),
  change: (id: string, body: ResponseChanges) =>
    call(api.PATCH('/api/v1/professional/responses/{responseId}', { ...response(id), body })),
  withdraw: (id: string) => call(api.POST('/api/v1/professional/responses/{responseId}/withdraw', response(id))),
  write: (id: string, body: string) =>
    call(api.POST('/api/v1/professional/responses/{responseId}/messages', { ...response(id), body: { body } })),
  decline: (id: string, reason: string) =>
    call(
      api.POST('/api/v1/professional/assignments/{assignmentId}/decline', {
        ...assignment(id),
        body: reason ? { reason } : {},
      }),
    ),
  notTaken: (id: string, reason: string) =>
    call(
      api.POST('/api/v1/professional/assignments/{assignmentId}/not-taken', {
        ...assignment(id),
        body: reason ? { reason } : {},
      }),
    ),
  report: (id: string, body: NewReport) =>
    call(api.POST('/api/v1/professional/assignments/{assignmentId}/completion-report', { ...assignment(id), body })),
  feedback: (id: string, body: Feedback) =>
    call(api.POST('/api/v1/professional/assignments/{assignmentId}/feedback', { ...assignment(id), body })),
};

export function useFeed(filter: FeedFilter) {
  return useInfiniteQuery({
    queryKey: [...FEED, filter],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/professional/jobs/feed', {
          params: { query: { limit: PAGE_SIZE, ...filter, ...(pageParam ? { cursor: pageParam } : {}) } },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
    ...counted,
  });
}

export function useFeedJob(jobId: string) {
  return useQuery({
    queryKey: jobKey(jobId),
    queryFn: () =>
      call(api.GET('/api/v1/professional/jobs/{jobId}', { params: { path: { jobId } } })).then((answer) => answer.data),
    ...counted,
  });
}

export function useMyResponses(status: MyResponse['status'] | '') {
  return useInfiniteQuery({
    queryKey: [...RESPONSES, 'list', status],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/professional/responses', {
          params: {
            query: { limit: PAGE_SIZE, ...(status ? { status } : {}), ...(pageParam ? { cursor: pageParam } : {}) },
          },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
}

/** The newest responses by job, because the job list does not say which jobs were answered. An older one: the API says so. */
export function useAnsweredJobs() {
  return useQuery({
    queryKey: [...RESPONSES, 'newest'],
    queryFn: () => call(api.GET('/api/v1/professional/responses', { params: { query: { limit: MAX_PAGE } } })),
    select: ({ data }) => new Map(data.flatMap(({ id, job }) => (job ? [[job.id, id] as const] : []))),
  });
}

export function useMyResponse(id: string) {
  return useQuery({
    queryKey: responseKey(id),
    queryFn: () =>
      call(api.GET('/api/v1/professional/responses/{responseId}', response(id))).then((answer) => answer.data),
    refetchInterval: NEWS_MS,
  });
}

export function useMyMessages(id: string) {
  return useQuery({
    queryKey: messagesKey(id),
    queryFn: () =>
      call(api.GET('/api/v1/professional/responses/{responseId}/messages', response(id))).then((answer) => answer.data),
    refetchInterval: MESSAGES_MS,
  });
}

export function useMyAssignments(status: Assignment['status'] | '') {
  return useInfiniteQuery({
    queryKey: [...ASSIGNMENTS, 'list', status],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/professional/assignments', {
          params: {
            query: { limit: PAGE_SIZE, ...(status ? { status } : {}), ...(pageParam ? { cursor: pageParam } : {}) },
          },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
}

export function useMyAssignment(id: string) {
  return useQuery({
    queryKey: [...ASSIGNMENTS, 'one', id],
    queryFn: () =>
      call(api.GET('/api/v1/professional/assignments/{assignmentId}', assignment(id))).then((answer) => answer.data),
    refetchInterval: NEWS_MS,
  });
}

export function useConnects() {
  return useQuery({
    queryKey: CONNECTS,
    queryFn: () => call(api.GET('/api/v1/professional/connects')).then((answer) => answer.data),
  });
}

export function useWorkChanges() {
  const client = useQueryClient();
  return {
    /** The person asks for new jobs: the first page again, and only that one. */
    newJobs: () => client.resetQueries({ queryKey: FEED }),
    /** Asks again for the responses and assignments, never for the jobs, which have a quota. */
    refresh: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: RESPONSES }),
        client.invalidateQueries({ queryKey: ASSIGNMENTS }),
        client.invalidateQueries({ queryKey: CONNECTS }),
      ]),
    messages: (id: string, thread: Thread) => client.setQueryData(messagesKey(id), thread),
  };
}
