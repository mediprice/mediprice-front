import { z } from 'zod/mini';

import { HOME_CATEGORIES, type HomeCategoryId } from '@/features/npay/catalog';
import {
  buildPriceFiltersQuery,
  parsePriceFilters,
  type PriceFilters,
} from '@/features/npay/price-filters';
import {
  parseServiceRegion,
  regionQuery,
  type ServiceRegion,
} from '@/features/regions/service-region';
import { firstParam } from '@/lib/search-params';

import {
  defaultRadius,
  isInKorea,
  type LatLng,
  RADIUS_OPTIONS,
  type RadiusOption,
  roundLatLng,
} from './map-geo';

export type MapParams = {
  item: string | null;
  region: ServiceRegion;
  /** URL로 받은 지도 중심. 없으면 현재 위치나 지역 중심을 쓴다. */
  center: LatLng | null;
  radius: RadiusOption;
  /** 항목 가격 화면의 필터 조건(검증해 다시 만든 쿼리). 목록으로 돌아갈 때 그대로 되살린다. */
  back?: string | null;
  /** 지도 탭에서 고른 병원(ykiho). 공유하면 그 병원 카드가 열린 채 시작한다. */
  hospital?: string | null;
  /** 지도 탭의 분야 칩(홈 분야). 항목이 있으면 쓰지 않는다. */
  field?: HomeCategoryId | null;
};

const itemSchema = z.pipe(
  z.transform(firstParam),
  z.string().check(z.regex(/^[A-Za-z0-9]{1,20}$/)),
);
const hospitalSchema = z.pipe(
  z.transform(firstParam),
  z.string().check(z.regex(/^[A-Za-z0-9+/=]{1,200}$/)),
);
const fieldSchema = z.pipe(
  z.transform(firstParam),
  z.enum(
    HOME_CATEGORIES.map(({ id }) => id) as [
      HomeCategoryId,
      ...HomeCategoryId[],
    ],
  ),
);
const coordinate = z.pipe(z.transform(firstParam), z.coerce.number());
const radiusSchema = z.pipe(
  coordinate,
  z.custom<RadiusOption>((value) =>
    (RADIUS_OPTIONS as readonly unknown[]).includes(value),
  ),
);

/** 검증하지 못한 값은 버린다. 범위(한국) 밖 좌표는 중심이 없는 것으로 본다. */
export function parseMapParams(
  search: Record<string, string | string[] | undefined>,
): MapParams {
  const parsedItem = itemSchema.safeParse(search.item);
  const item = parsedItem.success ? parsedItem.data : null;
  const lat = coordinate.safeParse(search.lat);
  const lng = coordinate.safeParse(search.lng);
  const center =
    lat.success && lng.success && isInKorea({ lat: lat.data, lng: lng.data })
      ? roundLatLng({ lat: lat.data, lng: lng.data })
      : null;
  const radius = radiusSchema.safeParse(search.radius);
  const rawBack = firstParam(search.back);
  const back =
    item && typeof rawBack === 'string'
      ? buildPriceFiltersQuery(
          parsePriceFilters(Object.fromEntries(new URLSearchParams(rawBack))),
        ) || null
      : null;
  const hospital = hospitalSchema.safeParse(search.h);
  const field = fieldSchema.safeParse(search.field);
  return {
    item,
    region: parseServiceRegion(search.region),
    center,
    radius: radius.success ? radius.data : defaultRadius(item !== null),
    back,
    hospital: hospital.success ? hospital.data : null,
    field: !item && field.success ? field.data : null,
  };
}

/** 기본값은 빼서 짧은 쿼리 문자열을 만든다. 현재 위치는 사용자가 지역을 직접 고른 경우에만 담는다. */
export function buildMapQuery(params: MapParams) {
  const search = new URLSearchParams();
  if (params.item) search.set('item', params.item);
  const { region } = regionQuery(params.region);
  if (region) search.set('region', region);
  if (params.center) {
    const { lat, lng } = roundLatLng(params.center);
    search.set('lat', String(lat));
    search.set('lng', String(lng));
  }
  if (params.radius !== defaultRadius(params.item !== null)) {
    search.set('radius', String(params.radius));
  }
  if (params.item && params.back) search.set('back', params.back);
  if (params.hospital) search.set('h', params.hospital);
  if (!params.item && params.field) search.set('field', params.field);
  return search.toString();
}

/** 항목 조건을 지운 지도 주소. "이 지역에서 다시 찾기"가 주소창에 바로 쓴 중심·반경을 지키도록 지금 주소에서 만든다. */
export function mapQueryWithoutItem(currentSearch: string) {
  const search = new URLSearchParams(currentSearch);
  const current = parseMapParams(Object.fromEntries(search));
  return buildMapQuery({
    ...current,
    item: null,
    back: null,
    hospital: null,
    /** 주소에 없던 반경은 항목이 있을 때의 기본값이라, 항목 없는 기본값으로 돌려야 주소에 남지 않는다. */
    radius: search.has('radius') ? current.radius : defaultRadius(false),
  });
}

/** 항목 가격 화면에서 지도로 가는 링크. 지금 필터를 back으로 넘겨 돌아올 때 되살린다. */
export function mapHrefForItem(item: string, filters: PriceFilters) {
  const search = new URLSearchParams({ item, ...regionQuery(filters.region) });
  const back = buildPriceFiltersQuery(filters);
  if (back) search.set('back', back);
  return `/map?${search.toString()}` as const;
}
