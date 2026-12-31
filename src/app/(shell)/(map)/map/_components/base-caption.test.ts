import { describe, expect, it } from 'vitest';

import { baseCaptionKey } from './base-caption';

describe('baseCaptionKey', () => {
  it('내 위치로 찾았으면 내 위치 기준이다', () => {
    expect(baseCaptionKey('location', 'metro')).toBe('myLocation');
  });

  it('지도를 옮겨 찾거나 공유 주소로 왔으면 지도 중심 기준이다', () => {
    expect(baseCaptionKey('area', 'metro')).toBe('mapCenter');
    expect(baseCaptionKey('url', 'gyeonggi')).toBe('mapCenter');
  });

  it('좁힌 시·군·구로 열었으면 그 지역 기준이다', () => {
    expect(baseCaptionKey('district', 'seoul')).toBe('district');
  });

  it('위치를 못 쓰면 지역 중심(서울시청·경기도청) 기준이라고 알린다', () => {
    expect(baseCaptionKey('fallback', 'metro')).toBe('seoulCityHall');
    expect(baseCaptionKey('fallback', 'seoul')).toBe('seoulCityHall');
    expect(baseCaptionKey('fallback', 'gyeonggi')).toBe('gyeonggiOffice');
  });
});
