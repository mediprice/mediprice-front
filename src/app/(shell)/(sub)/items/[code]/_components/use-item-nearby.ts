'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { nearbyWithin } from '@/features/map/exact-distance';
import type { LatLng, RadiusOption } from '@/features/map/map-geo';
import { mapQueries, type NearbySort } from '@/features/map/queries';
import { comparableBand } from '@/features/npay/average-verdict';
import { npayQueries } from '@/features/npay/queries';
import { DEFAULT_REGION, sidoCodesOf } from '@/features/regions/service-region';

const PAGE_SIZE = 30;

/**
 * 내 위치 주변에서 이 항목 가격이 있는 병원. 가격은 지도 화면과 같이 서울·경기 평균과 견줄 수 있는 범위 안에서만 최저가를 매긴다.
 * 가까운 순은 정확한 내 위치로 거리를 다시 재고 다시 놓고, 가격순은 서버 순서를 지킨 채 거리만 고친다. 둘 다 반경 밖은 뺀다.
 */
export function useItemNearby({
  code,
  position,
  radius,
  sort,
}: {
  code: string;
  position: LatLng;
  radius: RadiusOption;
  sort: NearbySort;
}) {
  const regionSummary = useQuery(
    npayQueries.summaryIn(code, sidoCodesOf(DEFAULT_REGION)),
  );
  const query = useInfiniteQuery({
    ...mapQueries.nearby({
      ...position,
      radius,
      npayCode: code,
      band: comparableBand(regionSummary.data?.avgPrice),
      sort,
      size: PAGE_SIZE,
    }),
    enabled: !regionSummary.isPending,
  });

  const hospitals = useMemo(
    () =>
      nearbyWithin(query.data?.pages ?? [], position, radius, {
        keepOrder: sort === 'price',
      }),
    [query.data, position, radius, sort],
  );

  /** 지도는 search가 새 객체면 처음 범위로 다시 맞추므로 값이 같으면 같은 객체를 준다. */
  const search = useMemo(
    () => ({ center: position, radius }),
    [position, radius],
  );

  return { query, hospitals, search };
}
