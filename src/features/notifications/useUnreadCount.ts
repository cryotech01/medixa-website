import { useQuery } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import { api } from '@/lib/session/session';

/** The number beside "Notifications", asked for once a minute while the tab is in front. */
export function useUnreadCount(enabled: boolean): number {
  const { data } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => call(api.GET('/api/v1/me/notifications/unread-count')).then((answer) => answer.data),
    enabled,
    refetchInterval: 60_000,
  });
  return data?.total ?? 0;
}
