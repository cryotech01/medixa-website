import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/session/session';

import { call } from './client';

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
        brands: brands.data.map(({ id, name, categoryIds }) => ({ value: id, label: name, categoryIds })),
      };
    },
    staleTime: 10 * 60_000,
  });
}
