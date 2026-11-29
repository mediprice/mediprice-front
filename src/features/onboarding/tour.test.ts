import { describe, expect, it } from 'vitest';

import { shouldShowTour, TOUR_STEPS } from './tour';

describe('TOUR_STEPS', () => {
  it('증상 상자, 위치, 분야, 직접 찾아보기 순서다', () => {
    expect(TOUR_STEPS).toEqual(['ask', 'location', 'fields', 'try']);
  });
});

describe('shouldShowTour', () => {
  it('모바일 첫 방문이면 보여 준다', () => {
    expect(shouldShowTour({ isMobile: true, seen: false, forced: false })).toBe(
      true,
    );
  });

  it('이미 봤거나 데스크톱이면 보여 주지 않는다', () => {
    expect(shouldShowTour({ isMobile: true, seen: true, forced: false })).toBe(
      false,
    );
    expect(
      shouldShowTour({ isMobile: false, seen: false, forced: false }),
    ).toBe(false);
  });

  it('다시 보기를 누르면 본 적이 있어도 보여 준다', () => {
    expect(shouldShowTour({ isMobile: true, seen: true, forced: true })).toBe(
      true,
    );
    expect(shouldShowTour({ isMobile: false, seen: true, forced: true })).toBe(
      true,
    );
  });
});
