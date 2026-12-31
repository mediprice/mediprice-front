import {
  infiniteQueryOptions,
  mutationOptions,
  type QueryClient,
  queryOptions,
} from '@tanstack/react-query';

import { consentKeys, consentQueries } from '@/features/auth/queries';
import type { PriceBand } from '@/features/npay/average-verdict';
import type { NpayPriceCondition } from '@/features/npay/queries';
import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { ANONYMOUS_REQUEST_HEADER } from '@/lib/api/paths';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import { locationUsageApi } from './location-usage-api';
import {
  centralPoint,
  clampRadius,
  clampToKorea,
  coarsenLatLng,
  type LatLng,
} from './map-geo';

export type NearbyHospital = components['schemas']['NearbyHospitalResponse'];
export type NearbyCondition = components['schemas']['NearbyCondition'] &
  Partial<PriceBand>;
export type NearbySearch = {
  lat: number;
  lng: number;
  radius: number;
  npayCode?: string;
  /** 항목 코드와 함께 주면 이 범위의 가격만으로 병원별 최저가를 매기고, 범위 안 가격이 없는 병원은 뺀다. */
  band?: PriceBand | null;
  /** 한 번에 받을 병원 수. 기본은 지도에 올리는 50곳이다. */
  size?: number;
  /** 가까운 순(기본) 또는 가격 낮은 순. 가격순은 항목 코드가 있을 때만 보낸다. */
  sort?: NearbySort;
  /** 항목 없이 비급여 가격이 있는 병원만(병원별 항목 수와 함께). */
  pricedOnly?: boolean;
  /** 항목 없이 이 중분류의 가격이 있는 병원만(홈 분야 칩). */
  categoryCodes?: readonly string[];
};

export type NearbySort = 'distance' | 'price';

/** 시·군·구 중심을 어림할 때 좌표를 읽을 병원 수. */
const DISTRICT_SAMPLE = 5;
const ONE_DAY = 24 * 60 * 60 * 1000;

/** 지도에 한꺼번에 올려도 느려지지 않는 크기. 더 보려면 목록에서 다음 페이지를 받는다. */
const NEARBY_PAGE_SIZE = 50;

/** 흐린 중심은 정확한 중심에서 최대 약 710m(위도·경도 0.005°) 떨어진다. 그만큼 넓혀 받아야 반경 안 병원을 놓치지 않는다. */
const COARSE_PADDING_METERS = 800;

/**
 * 지도 중심이 한국 밖이어도 400이 나지 않게 범위 안으로 붙이고, 약 1km 격자로 흐린 좌표만 보낸다(coarsenLatLng).
 * 반경은 흐린 만큼 넓혀 보내므로, 받은 병원은 nearbyWithin으로 정확한 중심에서 다시 재 반경 밖을 뺀다.
 */
export function toNearbyCondition(search: NearbySearch): NearbyCondition {
  const center = coarsenLatLng(clampToKorea(search));
  return {
    lat: center.lat,
    lng: center.lng,
    radius: clampRadius(search.radius + COARSE_PADDING_METERS),
    ...(search.npayCode && { npayCode: search.npayCode, ...search.band }),
    ...(search.npayCode && search.sort === 'price' && { sort: 'price' }),
    ...(!search.npayCode && search.pricedOnly && { pricedOnly: true }),
    ...(!search.npayCode &&
      search.categoryCodes?.length && {
        categoryCodes: [...search.categoryCodes],
      }),
  };
}

export const mapKeys = {
  all: ['map'] as const,
  nearby: (condition: NearbyCondition) =>
    [...mapKeys.all, 'nearby', condition] as const,
};

export const mapQueries = {
  /** 접속 주소(IP)로 어림한 위치. 한 번만 묻고, 모르거나 실패하면 null이라 지역 중심으로 넘어간다. */
  approxLocation: () =>
    queryOptions({
      queryKey: ['map', 'approx-location'],
      queryFn: async (): Promise<LatLng | null> => {
        const response = await fetch('/bff/approx-location');
        if (!response.ok) return null;
        const body: { position: LatLng | null } = await response.json();
        return body.position;
      },
      staleTime: Infinity,
      retry: false,
    }),
  /** 위치 기능을 판단할 동의 현황. 다른 탭·기기의 철회를 놓치지 않게 화면에 붙을 때마다 다시 받고, 받는 동안은 판단을 미룬다. */
  locationConsent: (isSignedIn: boolean) =>
    queryOptions({
      ...consentQueries.status(),
      staleTime: 0,
      enabled: isSignedIn,
    }),
  /**
   * 좁힌 시·군·구의 중심. 지역 API에 좌표가 없어, 그 지역에서 이 항목 가격을 공개한 병원 몇 곳 가운데 한가운데 병원의 좌표를 쓴다.
   * 좌표를 하나도 못 얻으면 null이고, 지도는 시청·도청 기준으로 연다.
   */
  districtCenter: (npayCode: string, condition: NpayPriceCondition) =>
    queryOptions({
      queryKey: [
        ...mapKeys.all,
        'districtCenter',
        npayCode,
        condition,
      ] as const,
      queryFn: async (): Promise<{ center: LatLng; name: string } | null> => {
        const prices = await unwrap(
          apiClient.GET('/api/npay-items/{npayCode}/prices', {
            params: {
              path: { npayCode },
              query: {
                condition,
                sortCondition: {},
                pageQuery: { page: 0, size: 30 },
              },
            },
          }),
        );
        const ids = [...new Set(prices.content.map((row) => row.ykiho))];
        const details = await Promise.all(
          ids.slice(0, DISTRICT_SAMPLE).map((ykiho) =>
            unwrap(
              apiClient.GET('/api/hospitals/{ykiho}', {
                params: { path: { ykiho } },
              }),
            ).catch(() => null),
          ),
        );
        const center = centralPoint(
          details.flatMap((detail) =>
            detail?.latitude != null && detail.longitude != null
              ? [{ lat: detail.latitude, lng: detail.longitude }]
              : [],
          ),
        );
        const name = prices.content[0]?.sgguName;
        return center && name ? { center, name } : null;
      },
      staleTime: ONE_DAY,
    }),
  /** 가까운 순. 항목 코드를 주면 그 항목 가격이 있는 병원만, 병원별 최저가(minPrice)와 함께 온다. 흐린 위치가 계정과 묶이지 않게 로그인 없이 보낸다. */
  nearby: (search: NearbySearch) => {
    const condition = toNearbyCondition(search);
    const size = search.size ?? NEARBY_PAGE_SIZE;
    return infiniteQueryOptions({
      queryKey: [...mapKeys.nearby(condition), size] as const,
      queryFn: ({ pageParam }) =>
        unwrap(
          apiClient.GET('/api/hospitals/nearby', {
            headers: { [ANONYMOUS_REQUEST_HEADER]: '1' },
            params: {
              query: {
                condition,
                pageQuery: { page: pageParam, size },
              },
            },
          }),
        ),
      initialPageParam: 0,
      getNextPageParam: (last) =>
        last.page + 1 < last.totalPages ? last.page + 1 : undefined,
    });
  },
};

export const locationUsageMutations = {
  /** 현재 위치로 주변 병원을 찾았다는 사실을 기록한다. 다른 탭·기기에서 철회해 동의가 없다고 하면(403) 동의 현황을 다시 받는다. */
  record: (queryClient: QueryClient) =>
    mutationOptions({
      mutationFn: () => locationUsageApi.record(),
      onError: (error) => {
        if (
          error instanceof ApiError &&
          error.code === 'LOCATION_CONSENT_REQUIRED'
        ) {
          void queryClient.invalidateQueries({
            queryKey: consentKeys.status(),
          });
        }
      },
    }),
};
