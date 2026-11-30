'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { MapMarker } from '@/features/map/components/marker-icon';
import { withExactDistances } from '@/features/map/exact-distance';
import {
  mapQueries,
  type NearbyHospital,
  type NearbySort,
} from '@/features/map/queries';
import { comparableBand } from '@/features/npay/average-verdict';
import { npayQueries } from '@/features/npay/queries';
import { DEFAULT_REGION, sidoCodesOf } from '@/features/regions/service-region';

import type { MapSearch } from './use-map-search';

const PLACEHOLDER_SEARCH = { lat: 0, lng: 0, radius: 0 };
/** 지도 탭은 한 번에 가까운 100곳(백엔드 최대)을 핀으로 찍고, 더 있으면 목록에서 이어 받는다. */
const MAP_TAB_PAGE_SIZE = 100;

/**
 * 주변 병원(페이지를 이어 붙여 중복 제거, 정확한 중심에서 잰 가까운 순)과 지도 마커. 항목이 있으면 마커에 병원별 최저가를 쓴다.
 * 최저가는 서울·경기 평균과 견줄 수 있는 범위(평균의 1/3~3배) 안에서만 매긴다. 1일당·5분 같은 다른 구성의 가격이 최저가로 뜨지 않게
 * 평균(목록의 꼬리표와 같은 요약)을 받은 뒤 찾고, 요약이 실패하면 범위 없이 찾는다.
 */
export function useNearbyResults(
  search: MapSearch | null,
  item: string | null,
  {
    categoryCodes = null,
    sort = 'distance',
  }: {
    /** 항목 없이 분야 칩으로 거를 중분류 코드. 없으면 가격 공개 병원 전부다. */
    categoryCodes?: readonly string[] | null;
    sort?: NearbySort;
  } = {},
) {
  const tPrice = useTranslations('common.price');
  const regionSummary = useQuery({
    ...npayQueries.summaryIn(item ?? '', sidoCodesOf(DEFAULT_REGION)),
    enabled: item !== null,
  });
  const query = useInfiniteQuery({
    ...mapQueries.nearby({
      ...(search
        ? { ...search.center, radius: search.radius }
        : PLACEHOLDER_SEARCH),
      size: MAP_TAB_PAGE_SIZE,
      ...(item
        ? {
            npayCode: item,
            band: comparableBand(regionSummary.data?.avgPrice),
            sort,
          }
        : { pricedOnly: true, ...(categoryCodes && { categoryCodes }) }),
    }),
    enabled: search !== null && (item === null || !regionSummary.isPending),
  });

  const hospitals = useMemo(() => {
    const seen = new Set<string>();
    const list: NearbyHospital[] = [];
    for (const hospital of query.data?.pages.flatMap((page) => page.content) ??
      []) {
      if (seen.has(hospital.ykiho)) continue;
      seen.add(hospital.ykiho);
      list.push(hospital);
    }
    return search
      ? withExactDistances(list, search.center, { keepOrder: sort === 'price' })
      : list;
  }, [query.data, search, sort]);

  const markers = useMemo<MapMarker[]>(
    () =>
      hospitals.flatMap((hospital) => {
        if (hospital.latitude === null || hospital.longitude === null) {
          return [];
        }
        const kind = !item
          ? 'plain'
          : hospital.minPrice === null
            ? 'noPrice'
            : 'price';
        const label =
          kind === 'plain'
            ? hospital.name
            : hospital.minPrice === null
              ? tPrice('none')
              : tPrice('won', { amount: hospital.minPrice });
        return [
          {
            id: hospital.ykiho,
            position: { lat: hospital.latitude, lng: hospital.longitude },
            kind,
            label,
          },
        ];
      }),
    [hospitals, item, tPrice],
  );

  return { query, hospitals, markers };
}
