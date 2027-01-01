export type AverageComparison = {
  direction: 'below' | 'above' | 'same';
  /** 평균과의 차이(%)를 반올림한 값으로, same이면 0이다. */
  percent: number;
};

/** 몇 % 차이는 싼 편인지 판단하는 데 도움이 되지 않아 이만큼(%) 안쪽은 "평균 수준"으로 본다. */
const SAME_WITHIN_PERCENT = 5;

/** 0원이 아닌데 100% 싸다고 말하지 않게 99%에서 멈춘다. */
export function compareToAverage(
  price: number | null | undefined,
  average: number | null | undefined,
): AverageComparison | null {
  if (price == null || average == null) return null;
  if (!Number.isFinite(price) || !Number.isFinite(average)) return null;
  if (average <= 0 || price < 0) return null;
  const exact = (Math.abs(price - average) / average) * 100;
  if (exact < SAME_WITHIN_PERCENT) return { direction: 'same', percent: 0 };
  const percent = Math.round(exact);
  if (price < average) {
    return {
      direction: 'below',
      percent: price > 0 ? Math.min(percent, 99) : 100,
    };
  }
  return { direction: 'above', percent };
}

/** 평균의 1/3~3배 밖은 병원이 싸거나 비싸서가 아니라 세부 구성이 달라서 생기므로 % 차이를 말하지 않는다(docs 14장). */
const COMPARABLE_RATIO = 3;

export type AverageVerdict =
  | { kind: 'comparable'; comparison: AverageComparison }
  | { kind: 'incomparable' };

export function judgeAgainstAverage(
  price: number | null | undefined,
  average: number | null | undefined,
): AverageVerdict | null {
  const comparison = compareToAverage(price, average);
  if (!comparison || price == null || average == null) return null;
  const ratio = price / average;
  if (ratio < 1 / COMPARABLE_RATIO || ratio > COMPARABLE_RATIO) {
    return { kind: 'incomparable' };
  }
  return { kind: 'comparable', comparison };
}

export type PriceBand = { minPrice: number; maxPrice: number };

/** judgeAgainstAverage와 같은 범위(경계 포함)이며, 가격은 원 단위 정수라 아래는 올리고 위는 내린다. */
export function comparableBand(
  average: number | null | undefined,
): PriceBand | null {
  if (average == null || !(average > 0)) return null;
  return {
    minPrice: Math.ceil(average / COMPARABLE_RATIO),
    maxPrice: Math.floor(average * COMPARABLE_RATIO),
  };
}
