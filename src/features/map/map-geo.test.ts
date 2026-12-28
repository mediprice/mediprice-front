import { describe, expect, it } from 'vitest';

import {
  boundsAround,
  centralPoint,
  clampRadius,
  clampToKorea,
  defaultRadius,
  distanceBetween,
  hasMovedAway,
  isInKorea,
  isWithinView,
  panIntoVisibleView,
  regionCenter,
  roundLatLng,
  SEOUL_CITY_HALL,
} from './map-geo';

describe('clampToKorea', () => {
  it('범위 안의 좌표는 그대로 둔다', () => {
    expect(clampToKorea(SEOUL_CITY_HALL)).toEqual(SEOUL_CITY_HALL);
  });

  it('범위 밖 좌표는 가장 가까운 경계(위도 33~39, 경도 124~132)로 붙인다', () => {
    expect(clampToKorea({ lat: 40.2, lng: 123.1 })).toEqual({
      lat: 39,
      lng: 124,
    });
    expect(clampToKorea({ lat: 30, lng: 140 })).toEqual({ lat: 33, lng: 132 });
    expect(clampToKorea({ lat: 35.1, lng: 135 })).toEqual({
      lat: 35.1,
      lng: 132,
    });
  });

  it('경계 값은 범위 안으로 본다', () => {
    expect(isInKorea({ lat: 39, lng: 132 })).toBe(true);
    expect(isInKorea({ lat: 33, lng: 124 })).toBe(true);
    expect(isInKorea({ lat: 39.0001, lng: 127 })).toBe(false);
  });
});

describe('clampRadius', () => {
  it('백엔드가 받는 100m~10km로 자르고 정수로 맞춘다', () => {
    expect(clampRadius(50)).toBe(100);
    expect(clampRadius(25000)).toBe(10000);
    expect(clampRadius(1234.6)).toBe(1235);
  });
});

describe('defaultRadius', () => {
  it('항목을 고르면 3km, 아니면 병원이 많아 1km에서 시작한다', () => {
    expect(defaultRadius(true)).toBe(3000);
    expect(defaultRadius(false)).toBe(1000);
  });
});

describe('roundLatLng', () => {
  it('소수 다섯째 자리로 반올림한다', () => {
    expect(roundLatLng({ lat: 37.566535123, lng: 126.977969999 })).toEqual({
      lat: 37.56654,
      lng: 126.97797,
    });
  });
});

describe('distanceBetween · hasMovedAway', () => {
  it('서울시청과 강남역 사이는 약 8.8km다', () => {
    const gangnam = { lat: 37.4979, lng: 127.0276 };
    expect(distanceBetween(SEOUL_CITY_HALL, gangnam)).toBeGreaterThan(8500);
    expect(distanceBetween(SEOUL_CITY_HALL, gangnam)).toBeLessThan(9100);
  });

  it('반경의 1/4보다 멀리 옮겼을 때만 다시 찾기를 권한다', () => {
    const near = { lat: SEOUL_CITY_HALL.lat + 0.001, lng: SEOUL_CITY_HALL.lng };
    const far = { lat: SEOUL_CITY_HALL.lat + 0.01, lng: SEOUL_CITY_HALL.lng };
    expect(hasMovedAway(SEOUL_CITY_HALL, near, 1000)).toBe(false);
    expect(hasMovedAway(SEOUL_CITY_HALL, far, 1000)).toBe(true);
    expect(hasMovedAway(SEOUL_CITY_HALL, far, 10000)).toBe(false);
  });
});

describe('regionCenter', () => {
  it('경기만 경기도청이고 서울·서울경기·전국은 서울시청이다', () => {
    expect(regionCenter('metro')).toEqual(SEOUL_CITY_HALL);
    expect(regionCenter('seoul')).toEqual(SEOUL_CITY_HALL);
    expect(regionCenter('all')).toEqual(SEOUL_CITY_HALL);
    expect(regionCenter('gyeonggi')).not.toEqual(SEOUL_CITY_HALL);
    expect(isInKorea(regionCenter('gyeonggi'))).toBe(true);
  });
});

describe('boundsAround', () => {
  it('서울시청 반경 1km는 위도 약 ±0.009°, 경도 약 ±0.0113°다', () => {
    const bounds = boundsAround(SEOUL_CITY_HALL, 1000);
    expect(bounds.north - SEOUL_CITY_HALL.lat).toBeCloseTo(0.00898, 4);
    expect(SEOUL_CITY_HALL.lng - bounds.west).toBeCloseTo(0.01133, 4);
    expect(
      distanceBetween(SEOUL_CITY_HALL, {
        lat: bounds.north,
        lng: SEOUL_CITY_HALL.lng,
      }),
    ).toBeCloseTo(1000, -1);
  });
});

describe('centralPoint', () => {
  it('평균에 가장 가까운 지점을 고르고, 하나도 없으면 null이다', () => {
    const middle = { lat: 37.51, lng: 127.03 };
    expect(
      centralPoint([
        { lat: 37.5, lng: 127 },
        middle,
        { lat: 37.55, lng: 127.1 },
      ]),
    ).toEqual(middle);
    expect(centralPoint([])).toBeNull();
  });
});

describe('isWithinView', () => {
  const center = { x: 500, y: 300 };
  const size = { width: 1000, height: 600 };

  it('가장자리에서 여백 안쪽이면 그대로 둔다', () => {
    expect(isWithinView({ x: 900, y: 500 }, center, size, 48)).toBe(true);
  });

  it('여백 안으로 들어가거나 화면 밖이면 옮겨야 한다', () => {
    expect(isWithinView({ x: 980, y: 300 }, center, size, 48)).toBe(false);
    expect(isWithinView({ x: 500, y: -20 }, center, size, 48)).toBe(false);
  });
});

describe('panIntoVisibleView', () => {
  const center = { x: 500, y: 300 };
  const size = { width: 1000, height: 600 };

  it('가려진 곳이 없고 여백 안쪽이면 옮기지 않는다', () => {
    expect(panIntoVisibleView({ x: 900, y: 500 }, center, size, 48)).toBeNull();
  });

  it('시트에 가려진 점은 보이는 영역 가운데로 오게 옮긴다', () => {
    expect(
      panIntoVisibleView({ x: 500, y: 500 }, center, size, 48, 300),
    ).toEqual({ x: 0, y: 350 });
  });

  it('시트 위로 보이는 점은 그대로 둔다', () => {
    expect(
      panIntoVisibleView({ x: 500, y: 200 }, center, size, 48, 300),
    ).toBeNull();
  });
});
