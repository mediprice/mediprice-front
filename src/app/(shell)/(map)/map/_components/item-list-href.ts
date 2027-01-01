import {
  regionQuery,
  type ServiceRegion,
} from '@/features/regions/service-region';

/** back은 항목 가격 화면에서 넘겨받은 필터 쿼리이고, 없으면 지역만 유지한다. */
export function itemListHref(
  item: string,
  region: ServiceRegion,
  back: string | null = null,
) {
  const query = back ?? new URLSearchParams(regionQuery(region)).toString();
  const path = `/items/${encodeURIComponent(item)}` as const;
  return query ? (`${path}?${query}` as const) : path;
}
