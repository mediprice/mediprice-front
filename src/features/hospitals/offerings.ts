import { HOME_CATEGORIES } from '@/features/npay/catalog';
import type { components } from '@/lib/api/schema';

export type HospitalOffering =
  components['schemas']['HospitalOfferingResponse'];

export type OfferingPrice =
  | { kind: 'single'; amount: number }
  | { kind: 'same'; amount: number; count: number }
  | { kind: 'range'; min: number; max: number; count: number };

const HIGHLIGHT_COUNT = 2;

function homeRank(categoryCode: string | null): number | null {
  if (!categoryCode) return null;
  const index = HOME_CATEGORIES.findIndex(({ categoryCodes }) =>
    categoryCodes.some((code) => code === categoryCode),
  );
  return index === -1 ? null : index;
}

/** 인기 순위 데이터가 없어 홈 분야 순서, 분류 이름순, 같은 분류 안은 싼 순으로 줄 세운다. */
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

/** "파절 등"처럼 이름만으로 알기 어려운 항목이 많아 소분류(광중합형 복합레진 충전)를 앞세운다. */
export function offeringTitle(offering: HospitalOffering): string {
  return offering.subcategoryName ?? offering.name;
}

export function offeringDetail(offering: HospitalOffering): string | null {
  return offering.name === offeringTitle(offering) ? null : offering.name;
}

/** 요약 카드의 대표 항목은 같은 제목을 한 번만 고른다. */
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

/** 이미 줄 세운 목록에서 이어진 같은 분류끼리만 묶는다. */
export function groupByCategory(list: readonly HospitalOffering[]) {
  const groups: { name: string; offerings: HospitalOffering[] }[] = [];
  for (const offering of list) {
    const name = offering.categoryName ?? '';
    const last = groups.at(-1);
    if (last && last.name === name) last.offerings.push(offering);
    else groups.push({ name, offerings: [offering] });
  }
  return groups;
}
