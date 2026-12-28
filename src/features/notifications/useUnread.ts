import { useQuery } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

/** How much is unread, in all and per workspace, asked for once a minute while the tab is in front. */
export function useUnread(enabled = true) {
  const { data } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => call(api.GET('/api/v1/me/notifications/unread-count')).then((answer) => answer.data),
    enabled,
    refetchInterval: 60_000,
  });
  return {
    total: data?.total ?? 0,
    of: ({ type, organizationId }: { type: string; organizationId?: string }) =>
      data?.byContext.find((item) => item.type === type && item.organizationId === (organizationId ?? null))?.unread ??
      0,
  };
}
