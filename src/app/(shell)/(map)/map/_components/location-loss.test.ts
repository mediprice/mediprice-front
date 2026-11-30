import { describe, expect, it } from 'vitest';

import { searchAfterLocationLoss, visiblePosition } from './location-loss';

const gps = { lat: 37.5649, lng: 126.9849 };
const cityHall = { lat: 37.5663, lng: 126.9779 };
const located = { center: gps, radius: 1000 as const };

describe('searchAfterLocationLoss', () => {
  it('내 위치로 찾던 중에 동의를 거두면 지역 중심으로 옮긴다', () => {
    expect(
      searchAfterLocationLoss({
        access: 'needsConsent',
        source: 'location',
        search: located,
        fallback: cityHall,
      }),
    ).toEqual({
      search: { center: cityHall, radius: 1000 },
      source: 'fallback',
    });
  });

  it('로그아웃해도 지역 중심으로 옮긴다', () => {
    expect(
      searchAfterLocationLoss({
        access: 'signedOut',
        source: 'location',
        search: located,
        fallback: cityHall,
      })?.search.center,
    ).toEqual(cityHall);
  });

  it('아직 위치를 쓸 수 있거나 상태를 다시 받는 중이면 그대로 둔다', () => {
    for (const access of ['ready', null] as const) {
      expect(
        searchAfterLocationLoss({
          access,
          source: 'location',
          search: located,
          fallback: cityHall,
        }),
      ).toBeNull();
    }
  });

  it('지도를 옮겨 찾았거나 공유 주소로 왔으면 그대로 둔다', () => {
    for (const source of ['area', 'url', 'fallback'] as const) {
      expect(
        searchAfterLocationLoss({
          access: 'needsConsent',
          source,
          search: located,
          fallback: cityHall,
        }),
      ).toBeNull();
    }
  });
});

describe('visiblePosition', () => {
  it('위치를 쓸 수 있을 때만 내 위치를 보여 준다', () => {
    expect(visiblePosition('ready', gps)).toEqual(gps);
    expect(visiblePosition('needsConsent', gps)).toBeNull();
    expect(visiblePosition('signedOut', gps)).toBeNull();
    expect(visiblePosition(null, gps)).toBeNull();
  });
});
