'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import Link from 'next/link';
import { useState } from 'react';

import { ListState } from '@/components/app/ListState';
import { PageBand } from '@/components/app/PageBand';
import { Button } from '@/components/ui/Button';
import { Notice as Message } from '@/components/ui/Notice';
import { useContexts } from '@/features/account/useContexts';
import { jobPath } from '@/features/jobs/queries';
import { assignmentPath, feedJobPath, myResponsePath } from '@/features/work/queries';
import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format/dates';
import { api } from '@/lib/session/session';

type Notice = paths['/api/v1/me/notifications']['get']['responses'][200]['content']['application/json']['data'][number];

/** Where a notice leads. */
function targetOf({ type, link, context: { organizationId } }: Notice): { href: string; label: string } | undefined {
  if (link?.kind === 'ORGANIZATION_JOB' && organizationId) {
    return { href: jobPath(organizationId, link.id), label: 'Open the job' };
  }
  if (link?.kind === 'REQUEST') return { href: jobPath(null, link.id), label: 'Open the request' };
  if (link?.kind === 'FEED_JOB') return { href: feedJobPath(link.id), label: 'Open the job' };
  if (link?.kind === 'RESPONSE') return { href: myResponsePath(link.id), label: 'Open your response' };
  if (link?.kind === 'ASSIGNMENT') return { href: assignmentPath(link.id), label: 'Open the assignment' };
  if (type === 'ORG_INVITATION') return { href: '/app', label: 'See the invitation' };
  if (type === 'ORG_INVITATION_ANSWERED' && organizationId) {
    return { href: `/app/organization/team?org=${organizationId}`, label: 'Open the team' };
  }
  if (type === 'VERIFICATION_DECIDED') {
    const href = organizationId
      ? `/app/organization/verification?org=${organizationId}`
      : '/app/professional/verification';
    return { href, label: 'Open the verification' };
  }
  return undefined;
}

/** All notices of the person, newest first. */
export function NotificationList() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const client = useQueryClient();
  const contexts = useContexts();
  const list = useInfiniteQuery({
    queryKey: ['notifications', 'list', unreadOnly],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/me/notifications', {
          params: {
            query: {
              limit: 20,
              ...(unreadOnly ? { unreadOnly: 'true' } : {}),
              ...(pageParam ? { cursor: pageParam } : {}),
            },
          },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
  const refresh = () => client.invalidateQueries({ queryKey: ['notifications'] });
  const readOne = useMutation({
    mutationFn: (notificationId: string) =>
      call(api.POST('/api/v1/me/notifications/{notificationId}/read', { params: { path: { notificationId } } })),
    onSuccess: refresh,
  });
  const readAll = useMutation({
    mutationFn: () => call(api.POST('/api/v1/me/notifications/read-all', { body: {} })),
    onSuccess: refresh,
  });

  const notices = list.data?.pages.flatMap((page) => page.data) ?? [];
  const problem = readOne.error ?? readAll.error;
  const organizationName = (id: string | null) => {
    const context = contexts.data?.find((item) => item.type === 'ORGANIZATION' && item.organization.id === id);
    return context?.type === 'ORGANIZATION' ? context.organization.name : undefined;
  };

  return (
    <>
      <PageBand title="Notifications" lead="What happened on DOTMEDIXA that concerns you, newest first." />
      <div className="container-page space-y-6 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Show" className="inline-flex rounded-md border border-control-border p-1">
            {[
              ['All', false],
              ['Unread', true],
            ].map(([label, value]) => (
              <button
                key={String(label)}
                type="button"
                aria-pressed={unreadOnly === value}
                onClick={() => setUnreadOnly(value === true)}
                className={clsx(
                  'min-h-11 rounded-sm px-5 font-semibold transition-colors duration-(--duration-fast)',
                  unreadOnly === value ? 'bg-primary text-white' : 'text-muted hover:text-primary',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {notices.some((notice) => !notice.readAt) ? (
            <Button
              variant="secondary"
              pending={readAll.isPending}
              pendingLabel="Marking…"
              onClick={() => readAll.mutate()}
            >
              Mark all as read
            </Button>
          ) : null}
        </div>
        {problem ? <Message kind="error">{errorMessage(problem)}</Message> : null}

        <div className="rounded-lg border border-divider">
          {!list.data ? (
            <ListState error={list.error} onRetry={list.refetch} />
          ) : notices.length === 0 ? (
            <div className="px-5 py-12 text-center sm:px-6">
              <p className="text-lg font-semibold">{unreadOnly ? 'Nothing unread' : 'No notifications yet'}</p>
              <p className="mt-2 text-muted">
                {unreadOnly
                  ? 'You have read everything.'
                  : 'When something needs your attention, you will see it here.'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-divider">
              {notices.map((notice) => {
                const target = targetOf(notice);
                return (
                  <li
                    key={notice.id}
                    className={clsx(
                      'border-l-4 px-5 py-4 first:rounded-t-lg last:rounded-b-lg sm:flex sm:items-start sm:justify-between sm:gap-6 sm:px-6',
                      notice.readAt ? 'border-l-transparent' : 'border-l-primary bg-primary-soft/40',
                    )}
                  >
                    <div className="min-w-0">
                      <h2 className={clsx('break-words text-base', notice.readAt ? 'font-medium' : 'font-bold')}>
                        {notice.title}
                        {notice.readAt ? null : <span className="sr-only"> (unread)</span>}
                      </h2>
                      <p className="mt-1 break-words text-muted">{notice.body}</p>
                      <p className="mt-2 text-sm text-muted">
                        <time dateTime={notice.createdAt}>{formatDateTime(notice.createdAt)}</time>
                        {organizationName(notice.context.organizationId)
                          ? ` · ${organizationName(notice.context.organizationId)}`
                          : null}
                      </p>
                      {target ? (
                        <Link
                          href={target.href}
                          onClick={() => {
                            if (!notice.readAt) readOne.mutate(notice.id);
                          }}
                          className="text-link inline-flex min-h-11 items-center"
                        >
                          {target.label}
                        </Link>
                      ) : null}
                    </div>
                    {notice.readAt ? null : (
                      <button
                        type="button"
                        onClick={() => readOne.mutate(notice.id)}
                        className="text-link mt-1 min-h-11 shrink-0 sm:mt-0"
                      >
                        Mark as read<span className="sr-only"> {notice.title}</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {list.hasNextPage ? (
          <Button
            variant="secondary"
            pending={list.isFetchingNextPage}
            pendingLabel="Loading…"
            onClick={() => void list.fetchNextPage()}
          >
            Show older
          </Button>
        ) : null}
      </div>
    </>
  );
}
