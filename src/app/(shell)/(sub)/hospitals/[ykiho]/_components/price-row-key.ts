import type { VariantSelection } from '@/features/hospitals/detail-links';

/** 선택 카드의 "목록으로 돌아가기"가 고른 행을 다시 찾을 때 쓰는 값이다. */
export function priceRowKey(code: string, variant: VariantSelection) {
  return `${code}|${variant.name}|${variant.price ?? ''}`;
}
