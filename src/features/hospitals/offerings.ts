import { HOME_CATEGORIES } from '@/features/npay/catalog';
import type { components } from '@/lib/api/schema';

export type HospitalOffering =
  components['schemas']['HospitalOfferingResponse'];

export type OfferingPrice =
  | { kind: 'single'; amount: number }
  | { kind: 'same'; amount: number; count: number }
  | { kind: 'range'; min: number; max: number; count: number };

const HIGHLIGHT_COUNT = 2;

/** 홈 분야(물리치료·치과·…) 안에서의 순서. 홈 분야가 아니면 null. */
function homeRank(categoryCode: string | null): number | null {
  if (!categoryCode) return null;
  const index = HOME_CATEGORIES.findIndex(({ categoryCodes }) =>
    (categoryCodes as readonly string[]).includes(categoryCode),
  );
  return index === -1 ? null : index;
}

/** 인기 순위 데이터가 없어 규칙으로 줄 세운다: 홈 분야 항목을 홈 순서대로 먼저, 나머지는 분류 이름순, 같은 분류 안은 싼 것부터. */
export function sortOfferings(
  list: readonly HospitalOffering[],
): HospitalOffering[] {
  return [...list].sort((a, b) => {
    const rankA = homeRank(a.categoryCode) ?? Number.POSITIVE_INFINITY;
    const rankB = homeRank(b.categoryCode) ?? Number.POSITIVE_INFINITY;
    if (rankA !== rankB) return rankA - rankB;
    const byCategory = (a.categoryName ?? '').localeCompare(
      b.categoryName ?? '',
      'ko',
    );
    if (byCategory !== 0) return byCategory;
    return a.minPrice - b.minPrice || a.npayCode.localeCompare(b.npayCode);
  });
}

/** 분야 칩의 중분류 코드로 거른다. null이면 그대로다. */
export function filterOfferings(
  list: readonly HospitalOffering[],
  categoryCodes: readonly string[] | null,
): HospitalOffering[] {
  if (!categoryCodes) return [...list];
  return list.filter(
    (offering) =>
      offering.categoryCode !== null &&
      categoryCodes.includes(offering.categoryCode),
  );
}

/** 세부 가격이 여러 개면 범위와 개수를 함께 말해, "[5분당]" 같은 단위 가격 하나가 대표 가격처럼 보이지 않게 한다. */
export function offeringPrice(offering: HospitalOffering): OfferingPrice {
  if (offering.priceCount <= 1) {
    return { kind: 'single', amount: offering.minPrice };
  }
  if (offering.minPrice === offering.maxPrice) {
    return {
      kind: 'same',
      amount: offering.minPrice,
      count: offering.priceCount,
    };
  }
  return {
    kind: 'range',
    min: offering.minPrice,
    max: offering.maxPrice,
    count: offering.priceCount,
  };
}

/** 항목의 제목. "파절 등"처럼 이름만으로 알기 어려운 항목이 많아 소분류(광중합형 복합레진 충전)를 앞세운다. */
export function offeringTitle(offering: HospitalOffering): string {
  return offering.subcategoryName ?? offering.name;
}

/** 제목 아래 줄(세부 이름). 제목과 같으면 null. */
export function offeringDetail(offering: HospitalOffering): string | null {
  return offering.name === offeringTitle(offering) ? null : offering.name;
}

/** 요약 카드에 띄울 대표 항목(정렬 순서의 앞 두 개, 분야 칩을 골랐으면 그 안에서). 같은 제목은 한 번만 고른다. */
export function pickHighlights(
  list: readonly HospitalOffering[],
  categoryCodes: readonly string[] | null,
): HospitalOffering[] {
  const picked: HospitalOffering[] = [];
  for (const offering of sortOfferings(filterOfferings(list, categoryCodes))) {
    if (picked.length === HIGHLIGHT_COUNT) break;
    if (
      picked.some((other) => offeringTitle(other) === offeringTitle(offering))
    )
      continue;
    picked.push(offering);
  }
  return picked;
}
