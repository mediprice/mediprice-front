'use client';

import { useRouter } from 'next/navigation';

import {
  buildPriceFiltersQuery,
  type PriceFilters,
} from '@/features/npay/price-filters';
import { startNavigation } from '@/lib/navigation/start-navigation';

export const RESULTS_HEADING_ID = 'item-prices-title';

/** 필터는 공유할 수 있게 URL에 두되, 기록을 쌓지 않고 스크롤 위치를 유지한다. */
export function useApplyFilters(code: string) {
  const router = useRouter();
  return (filters: PriceFilters, options?: { focusResults?: boolean }) => {
    const query = buildPriceFiltersQuery(filters);
    const path = `/items/${encodeURIComponent(code)}` as const;
    const href = query ? (`${path}?${query}` as const) : path;
    if (!startNavigation(href)) return;
    router.replace(href, { scroll: false });
    /** 누른 칩·버튼이 사라지므로 포커스를 결과 제목으로 옮긴다. */
    if (options?.focusResults) {
      document.getElementById(RESULTS_HEADING_ID)?.focus();
    }
  };
}
