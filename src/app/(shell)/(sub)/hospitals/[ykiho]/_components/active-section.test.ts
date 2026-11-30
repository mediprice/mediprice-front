import { describe, expect, it } from 'vitest';

import { activeSection } from './active-section';

describe('activeSection', () => {
  it('탭 아래 선에 닿은 마지막 구역이 현재 위치다', () => {
    expect(
      activeSection({
        tops: { prices: -300, hours: -10, location: 200, reviews: 600 },
        line: 50,
        atEnd: false,
      }),
    ).toBe('hours');
  });

  it('맨 끝까지 내렸으면 짧은 마지막 구역(후기)을 켠다', () => {
    expect(
      activeSection({
        tops: { prices: -300, hours: -10, location: 200, reviews: 600 },
        line: 50,
        atEnd: true,
      }),
    ).toBe('reviews');
  });

  it('아직 그려진 구역이 없으면 가격이다', () => {
    expect(
      activeSection({
        tops: { prices: null, hours: null, location: null, reviews: null },
        line: 50,
        atEnd: false,
      }),
    ).toBe('prices');
  });
});
