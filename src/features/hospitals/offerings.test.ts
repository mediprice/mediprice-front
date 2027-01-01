import { describe, expect, it } from 'vitest';

import {
  filterOfferings,
  groupByCategory,
  type HospitalOffering,
  offeringDetail,
  offeringPrice,
  offeringTitle,
  pickHighlights,
  sortOfferings,
} from './offerings';

const offering = (
  npayCode: string,
  categoryCode: string,
  minPrice: number,
  extra: Partial<HospitalOffering> = {},
): HospitalOffering => ({
  npayCode,
  name: npayCode,
  subcategoryName: null,
  categoryCode,
  categoryName: `분류${categoryCode}`,
  minPrice,
  maxPrice: minPrice,
  priceCount: 1,
  ...extra,
});

describe('sortOfferings', () => {
  it('홈 분야 항목을 홈 순서대로 먼저, 나머지는 분류 이름순, 같은 분류는 싼 것부터 둔다', () => {
    const list = [
      offering('Z1', 'ZZZ', 1000, { categoryName: '가분류' }),
      offering('D1', '1180Z', 300000),
      offering('P2', '1070Z', 80000),
      offering('P1', '1070Z', 40000),
      offering('Y1', 'YYY', 500, { categoryName: '나분류' }),
    ];
    expect(sortOfferings(list).map((o) => o.npayCode)).toEqual([
      'P1',
      'P2',
      'D1',
      'Z1',
      'Y1',
    ]);
  });
});

describe('filterOfferings', () => {
  const list = [offering('P1', '1070Z', 1), offering('D1', '1100Z', 1)];

  it('분야 칩의 중분류 코드에 드는 항목만 남긴다', () => {
    expect(filterOfferings(list, ['1070Z']).map((o) => o.npayCode)).toEqual([
      'P1',
    ]);
  });

  it('분야를 고르지 않았으면 전부다', () => {
    expect(filterOfferings(list, null)).toHaveLength(2);
  });
});

describe('offeringPrice', () => {
  it('가격이 하나면 그 금액이다', () => {
    expect(offeringPrice(offering('A', 'X', 40000))).toEqual({
      kind: 'single',
      amount: 40000,
    });
  });

  it('세부 가격이 여러 개면 범위와 개수를 함께 말한다(단위 가격이 대표처럼 보이지 않게)', () => {
    expect(
      offeringPrice(
        offering('A', 'X', 10000, { maxPrice: 120000, priceCount: 3 }),
      ),
    ).toEqual({ kind: 'range', min: 10000, max: 120000, count: 3 });
  });

  it('여러 개인데 금액이 모두 같으면 한 금액과 개수다', () => {
    expect(offeringPrice(offering('A', 'X', 50000, { priceCount: 2 }))).toEqual(
      { kind: 'same', amount: 50000, count: 2 },
    );
  });
});

describe('pickHighlights', () => {
  const list = [
    offering('D1', '1180Z', 300000),
    offering('P1', '1070Z', 40000),
    offering('P2', '1070Z', 80000),
  ];

  it('정렬 순서의 앞 두 개를 고른다', () => {
    expect(pickHighlights(list, null).map((o) => o.npayCode)).toEqual([
      'P1',
      'P2',
    ]);
  });

  it('분야 칩을 골랐으면 그 분야 안에서 고른다', () => {
    expect(pickHighlights(list, ['1180Z']).map((o) => o.npayCode)).toEqual([
      'D1',
    ]);
  });
});

describe('offeringTitle / offeringDetail', () => {
  it('소분류가 있으면 소분류가 제목이고 항목 이름은 아래 줄이다', () => {
    const o = offering('C', 'X', 1, {
      name: '파절 등',
      subcategoryName: '광중합형 복합레진 충전',
    });
    expect(offeringTitle(o)).toBe('광중합형 복합레진 충전');
    expect(offeringDetail(o)).toBe('파절 등');
  });

  it('소분류와 이름이 같거나 소분류가 없으면 한 줄이다', () => {
    const same = offering('M', 'X', 1, {
      name: '도수치료',
      subcategoryName: '도수치료',
    });
    expect(offeringTitle(same)).toBe('도수치료');
    expect(offeringDetail(same)).toBeNull();
    expect(
      offeringDetail(offering('B', 'X', 1, { name: '체외충격파' })),
    ).toBeNull();
  });
});

describe('pickHighlights 중복', () => {
  it('제목(소분류)이 같은 항목은 한 번만 고른다', () => {
    const list = [
      offering('V1', '1991C', 190000, { subcategoryName: '대상포진' }),
      offering('V2', '1991C', 200000, { subcategoryName: '대상포진' }),
      offering('V3', '1991C', 250000, { subcategoryName: '독감' }),
    ];
    expect(pickHighlights(list, null).map((o) => o.npayCode)).toEqual([
      'V1',
      'V3',
    ]);
  });
});

describe('groupByCategory', () => {
  it('이어진 같은 분류끼리 묶고, 분류 이름이 없으면 빈 이름으로 묶는다', () => {
    const list = [
      offering('A1', 'A', 1),
      offering('A2', 'A', 2),
      offering('B1', 'B', 3),
      offering('N1', 'N', 4, { categoryName: null }),
    ];
    expect(
      groupByCategory(list).map((group) => [
        group.name,
        group.offerings.map((o) => o.npayCode),
      ]),
    ).toEqual([
      ['분류A', ['A1', 'A2']],
      ['분류B', ['B1']],
      ['', ['N1']],
    ]);
  });
});
