import type { HospitalPrice, PriceSortOrder } from './price-stream';

/** 큰 숫자가 정렬 순서대로 읽히도록 정렬 기준과 같은 쪽 끝을 대표로 쓰고, 같은 값이면 먼저 나온 행이다. */
export function representativeVariant(
  variants: readonly HospitalPrice[],
  sort: PriceSortOrder,
) {
  const [first] = variants;
  if (!first) return null;
  let low = first;
  let high = first;
  for (const variant of variants) {
    if (variant.price < low.price) low = variant;
    if (variant.price > high.price) high = variant;
  }
  const hasSpread = high.price > low.price;
  if (sort === 'price_desc') {
    return {
      variant: high,
      other: hasSpread ? { kind: 'minimum' as const, price: low.price } : null,
    };
  }
  return {
    variant: low,
    other: hasSpread ? { kind: 'maximum' as const, price: high.price } : null,
  };
}
