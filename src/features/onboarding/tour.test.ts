import { afterEach, describe, expect, it, vi } from 'vitest';

import { markTourSeen, readTourSeen, shouldShowTour, TOUR_STEPS } from './tour';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TOUR_STEPS', () => {
  it('증상 상자, 위치 순서다', () => {
    expect(TOUR_STEPS).toEqual(['ask', 'location']);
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

describe('readTourSeen', () => {
  it('홈 화면 앱과 브라우저의 본 기록을 따로 둔다', () => {
    const store = new Map<string, string>();
    let isApp = false;
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: isApp }),
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
    expect(readTourSeen()).toBe(false);
    markTourSeen();
    expect(store.get('mediprice:tour-seen')).toBe('1');
    expect(readTourSeen()).toBe(true);
    isApp = true;
    expect(readTourSeen()).toBe(false);
  });

  it('저장소를 못 쓰면 본 것으로 친다', () => {
    expect(readTourSeen()).toBe(true);
  });
});
