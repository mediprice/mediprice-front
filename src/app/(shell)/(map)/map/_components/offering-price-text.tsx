'use client';

import { useTranslations } from 'next-intl';

import {
  type HospitalOffering,
  offeringPrice,
} from '@/features/hospitals/offerings';

/** 받을 수 있는 것 한 줄의 가격. 세부 가격이 여러 개면 범위와 개수를 함께 쓴다. */
export function OfferingPriceText({
  offering,
}: {
  offering: HospitalOffering;
}) {
  const t = useTranslations('map.offeringPrice');
  const price = offeringPrice(offering);
  if (price.kind === 'single') return t('single', { amount: price.amount });
  if (price.kind === 'same')
    return t('same', { amount: price.amount, count: price.count });
  return t('range', { min: price.min, max: price.max, count: price.count });
}
