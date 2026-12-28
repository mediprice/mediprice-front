import { describe, expect, it } from 'vitest';

import {
  byPriceThenDistance,
  readNearbyOptions,
  resolveItemView,
  writeNearbyOptions,
} from './item-view';

describe('resolveItemView', () => {
  it('위치를 쓸 수 있고 잡았으면 내 주변 보기다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'located',
      }),
    ).toBe('nearby');
  });

  it('거부했거나 동의를 철회했거나 로그아웃이면 지역 목록이다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'denied',
      }),
    ).toBe('regional');
    expect(resolveItemView({ access: 'needsConsent', geo: 'located' })).toBe(
      'regional',
    );
    expect(
      resolveItemView({
        access: 'signedOut',
        geo: 'idle',
      }),
    ).toBe('regional');
  });

  it('위치를 잡는 중이면 기다린다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'pending',
      }),
    ).toBe('waiting');
  });
});

describe('내 주변 보기의 정렬·반경', () => {
  it('주소에 없거나 모르는 값이면 가까운 순·3km다', () => {
    expect(readNearbyOptions(new URLSearchParams('near=x&radius=7'))).toEqual({
      sort: 'distance',
      radius: 3000,
    });
  });

  it('고른 값을 주소에 쓰고 다시 읽으며, 다른 조건은 두고 기본값은 지운다', () => {
    const query = writeNearbyOptions('region=seoul&near=price', {
      sort: 'price',
      radius: 5000,
    });
    expect(query).toBe('region=seoul&near=price&radius=5000');
    expect(readNearbyOptions(new URLSearchParams(query))).toEqual({
      sort: 'price',
      radius: 5000,
    });
    expect(writeNearbyOptions(query, { sort: 'distance', radius: 3000 })).toBe(
      'region=seoul',
    );
  });
});

describe('byPriceThenDistance', () => {
  it('같은 가격이면 가까운 병원이 먼저고 가격 없는 병원은 맨 뒤다', () => {
    const rows = [
      { id: 'far', minPrice: 40000, distanceMeters: 900 },
      { id: 'none', minPrice: null, distanceMeters: 10 },
      { id: 'near', minPrice: 40000, distanceMeters: 100 },
      { id: 'cheap', minPrice: 30000, distanceMeters: 2000 },
    ];
    expect(byPriceThenDistance(rows).map((row) => row.id)).toEqual([
      'cheap',
      'near',
      'far',
      'none',
    ]);
  });
});
