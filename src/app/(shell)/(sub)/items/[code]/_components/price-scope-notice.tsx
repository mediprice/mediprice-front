'use client';

import { useTranslations } from 'next-intl';

import type { PriceFilters } from '@/features/npay/price-filters';

import { useApplyFilters } from './use-apply-filters';

/**
 * 병원 수 옆에서 평균과 차이가 큰 가격을 몇 건 뺐는지 알리고 모두 보기와 오가게 한다. 이유 문장은 모두 보기에서만 목록 위에 쓴다.
 * 뺀 가격이 없으면(백엔드가 범위를 모르거나 모두 범위 안) 기본 화면에서는 그리지 않는다.
 */
export function PriceScopeNotice({
  code,
  filters,
  excludedCount,
}: {
  code: string;
  filters: PriceFilters;
  excludedCount: number;
}) {
  const t = useTranslations('items.scope');
  const applyFilters = useApplyFilters(code);
  const isAll = filters.prices === 'all';
  if (!isAll && excludedCount <= 0) return null;

  return (
    <p className="ml-auto flex items-center gap-2 text-caption text-text-secondary lg:ml-0">
      {!isAll && (
        <span className="tabular-nums">
          {t('excluded', { count: excludedCount })}
        </span>
      )}
      <button
        type="button"
        className="touch-target rounded-sm text-label text-primary-text hover:underline"
        onClick={() => {
          const { prices: _prices, ...rest } = filters;
          applyFilters(isAll ? rest : { ...filters, prices: 'all' }, {
            focusResults: true,
          });
        }}
      >
        {isAll ? t('showComparable') : t('showAll')}
      </button>
    </p>
  );
}
