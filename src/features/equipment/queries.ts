import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import { api } from '@/lib/session/session';

type Body<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer B } } } };
}
  ? B
  : never;

/** A machine in the register. */
export type MachineRow = Body<'/api/v1/organizations/{orgId}/equipment'>['data'][number];
/** One machine, with links to its photos. */
export type Machine = Body<'/api/v1/organizations/{orgId}/equipment/{equipmentId}'>['data'];
export type HistoryItem = Body<'/api/v1/organizations/{orgId}/equipment/{equipmentId}/service-history'>['data'][number];

const PAGE_SIZE = 20;
/** Photo links work for 15 minutes, so an open page asks for new ones before that. */
const PHOTO_LINKS_MS = 12 * 60_000;

const register = (orgId: string) => ['equipment', orgId, 'register'];
const machineKey = (orgId: string, equipmentId: string) => ['equipment', orgId, 'machine', equipmentId];

export const machinePath = (orgId: string, equipmentId: string) =>
  `/app/equipment/machine?org=${orgId}&id=${equipmentId}`;

/** How people call a machine: its brand and model. */
export const machineName = ({ brand, brandOther, model }: MachineRow) =>
  [brand?.name ?? brandOther, model].filter(Boolean).join(' ');

export function useRegister(orgId: string, status: MachineRow['status'], categoryId: string, enabled = true) {
  return useInfiniteQuery({
    enabled,
    queryKey: [...register(orgId), status, categoryId],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/organizations/{orgId}/equipment', {
          params: {
            path: { orgId },
            query: {
              status,
              limit: PAGE_SIZE,
              ...(categoryId ? { categoryId } : {}),
              ...(pageParam ? { cursor: pageParam } : {}),
            },
          },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
}

/** Every machine in use, for a form that offers them. */
export function useMachinesInUse(orgId: string, enabled: boolean) {
  return useQuery({
    enabled,
    queryKey: [...register(orgId), 'in use'],
    queryFn: async () => {
      const machines: MachineRow[] = [];
      let cursor: string | null = null;
      do {
        const page: Body<'/api/v1/organizations/{orgId}/equipment'> = await call(
          api.GET('/api/v1/organizations/{orgId}/equipment', {
            params: { path: { orgId }, query: { status: 'ACTIVE', limit: 50, ...(cursor ? { cursor } : {}) } },
          }),
        );
        machines.push(...page.data);
        cursor = page.meta.nextCursor;
      } while (cursor);
      return machines;
    },
  });
}

export function useMachine(orgId: string, equipmentId: string) {
  return useQuery({
    queryKey: machineKey(orgId, equipmentId),
    queryFn: () =>
      call(
        api.GET('/api/v1/organizations/{orgId}/equipment/{equipmentId}', { params: { path: { orgId, equipmentId } } }),
      ).then((answer) => answer.data),
    refetchInterval: PHOTO_LINKS_MS,
  });
}

export function useServiceHistory(orgId: string, equipmentId: string) {
  return useInfiniteQuery({
    queryKey: [...machineKey(orgId, equipmentId), 'history'],
    queryFn: ({ pageParam }) =>
      call(
        api.GET('/api/v1/organizations/{orgId}/equipment/{equipmentId}/service-history', {
          params: {
            path: { orgId, equipmentId },
            query: { limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) },
          },
        }),
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.meta.nextCursor,
  });
}

/** Puts a changed machine on the screen; the register is asked again when it is next shown. */
export function useShowMachine(orgId: string) {
  const client = useQueryClient();
  return (machine: Machine) => {
    client.setQueryData(machineKey(orgId, machine.id), machine);
    void client.invalidateQueries({ queryKey: register(orgId) });
  };
}
