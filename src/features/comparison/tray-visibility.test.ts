import { describe, expect, it } from 'vitest';

import { isTrayHiddenOn } from './tray-visibility';

describe('isTrayHiddenOn', () => {
  it('비교·지도·내 정보·법적 문서 화면에서는 숨긴다', () => {
    for (const path of [
      '/compare',
      '/map',
      '/my/medical-profile',
      '/my/history',
      '/privacy',
      '/terms',
      '/location-terms',
      '/policy/reviews',
    ]) {
      expect(isTrayHiddenOn(path)).toBe(true);
    }
  });

  it('검색·항목·병원 화면에서는 보인다', () => {
    for (const path of [
      '/search',
      '/items/MX1220000',
      '/hospitals/abc',
      '/compare-x',
    ]) {
      expect(isTrayHiddenOn(path)).toBe(false);
    }
  });
});

describe('병원 상세의 모바일 행동 바', () => {
  it('모바일 병원 상세에서는 하단 행동 바(관심·전화·길찾기)를 가리지 않게 숨긴다', () => {
    expect(isTrayHiddenOn('/hospitals/abc', { isMobile: true })).toBe(true);
  });

  it('데스크톱 병원 상세와 모바일 후기 쓰기 화면에서는 보인다', () => {
    expect(isTrayHiddenOn('/hospitals/abc', { isMobile: false })).toBe(false);
    expect(isTrayHiddenOn('/hospitals/abc/review', { isMobile: true })).toBe(
      false,
    );
  });
});
