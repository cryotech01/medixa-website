import { useQuery, useQueryClient } from '@tanstack/react-query';

import { call } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { paths } from '@/lib/api/schema';
import { api } from '@/lib/session/session';

type Data<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': { data: infer D } } } } };
}
  ? D
  : never;

export type Profile = Data<'/api/v1/professional/profile'>;
export type CapabilityType = Profile['capabilities'][number]['type'];
export type VerificationRecord = Data<'/api/v1/professional/verification-records'>[number];
export type DocumentType = Data<'/api/v1/professional/verification-document-types'>[number];

export const capabilityName: Record<CapabilityType, string> = {
  SERVICE_ENGINEER: 'Service engineer',
  SERVICE_TECHNICIAN: 'Service technician',
};

const PROFILE = ['professional', 'profile'];
const RECORDS = ['professional', 'records'];

/** `null` when the person has no professional profile yet. */
export function useProfile() {
  return useQuery({
    queryKey: PROFILE,
    queryFn: async (): Promise<Profile | null> => {
      try {
        return (await call(api.GET('/api/v1/professional/profile'))).data;
      } catch (error) {
        if (error instanceof ApiError && error.code === 'NOT_FOUND') return null;
        throw error;
      }
    },
  });
}

export function useRecords() {
  return useQuery({
    queryKey: RECORDS,
    queryFn: () => call(api.GET('/api/v1/professional/verification-records')).then((answer) => answer.data),
  });
}

export function useDocumentTypes() {
  return useQuery({
    queryKey: ['professional', 'document-types'],
    queryFn: () => call(api.GET('/api/v1/professional/verification-document-types')).then((answer) => answer.data),
  });
}

/** What the forms offer to choose from: cities, kinds of machine and brands. */
export function useCatalog() {
  return useQuery({
    queryKey: ['catalog'],
    queryFn: async () => {
      const [cities, categories, brands] = await Promise.all([
        call(api.GET('/api/v1/catalog/cities')),
        call(api.GET('/api/v1/catalog/equipment-categories')),
        call(api.GET('/api/v1/catalog/equipment-brands')),
      ]);
      return {
        cities: cities.data.map(({ code, name }) => ({ value: code, label: name })),
        categories: categories.data.map(({ id, name }) => ({ value: id, label: name })),
        brands: brands.data.map(({ id, name }) => ({ value: id, label: name })),
      };
    },
    staleTime: 10 * 60_000,
  });
}

/** Puts what a change returned on the screen, and asks again for what else it changed. */
export function useShowChanges() {
  const client = useQueryClient();
  return {
    profile(profile: Profile) {
      client.setQueryData(PROFILE, profile);
      void client.invalidateQueries({ queryKey: ['contexts'] });
    },
    record(record: VerificationRecord) {
      client.setQueryData<VerificationRecord[]>(RECORDS, (records = []) =>
        records.some(({ id }) => id === record.id)
          ? records.map((item) => (item.id === record.id ? record : item))
          : [record, ...records],
      );
      void client.invalidateQueries({ queryKey: PROFILE });
    },
  };
}
