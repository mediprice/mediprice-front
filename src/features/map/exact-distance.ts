import { distanceBetween, type LatLng } from './map-geo';

type Located = {
  latitude: number | null;
  longitude: number | null;
  distanceMeters: number;
};

/**
 * 서버는 약 1km로 흐린 중심에서 거리를 재므로, 브라우저에만 있는 정확한 중심에서 다시 재고 가까운 순으로 다시 놓는다.
 * 위치가 없는 병원은 서버 값을 그대로 둔다.
 */
export function withExactDistances<T extends Located>(
  hospitals: readonly T[],
  center: LatLng,
  { keepOrder = false }: { keepOrder?: boolean } = {},
): T[] {
  const measured = hospitals.map((hospital) =>
    hospital.latitude === null || hospital.longitude === null
      ? hospital
      : {
          ...hospital,
          distanceMeters: Math.round(
            distanceBetween(center, {
              lat: hospital.latitude,
              lng: hospital.longitude,
            }),
          ),
        },
  );
  /** 가격순처럼 서버가 정한 순서가 있으면 거리만 고치고 순서는 그대로 둔다. */
  return keepOrder
    ? measured
    : measured.sort((a, b) => a.distanceMeters - b.distanceMeters);
}

/** 이어 받은 페이지를 한 줄로 펴고(같은 병원은 한 번), 정확한 중심에서 다시 재 반경 밖은 뺀다. 서버는 흐린 중심에서 넉넉한 반경으로 찾는다. */
export function nearbyWithin<T extends Located & { ykiho: string }>(
  pages: readonly { content: readonly T[] }[],
  center: LatLng,
  radius: number,
  options: { keepOrder?: boolean } = {},
): T[] {
  const seen = new Set<string>();
  const unique = pages
    .flatMap((page) => page.content)
    .filter((hospital) => {
      if (seen.has(hospital.ykiho)) return false;
      seen.add(hospital.ykiho);
      return true;
    });
  return withExactDistances(unique, center, options).filter(
    (hospital) => hospital.distanceMeters <= radius,
  );
}
