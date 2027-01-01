import {
  regionQuery,
  type ServiceRegion,
} from '@/features/regions/service-region';

export type SuggestionId = 'category' | 'allCategories' | 'hospital' | 'item';

export function suggestionHref(
  id: SuggestionId,
  keyword: string,
  region: ServiceRegion,
) {
  const query =
    id === 'category' || id === 'allCategories'
      ? { category: 'all' }
      : id === 'hospital'
        ? { type: 'hospital', q: keyword }
        : { q: keyword };
  return {
    pathname: '/search',
    query: { ...query, ...regionQuery(region) },
  } as const;
}
