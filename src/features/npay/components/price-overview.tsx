import { useTranslations } from 'next-intl';

import type { PriceSummary } from '@/features/npay/price-summary';
import { cn } from '@/lib/utils';

/**
 * 평균을 크게, 병원 수를 작게 보여 준다. 최저~최고는 항목 화면(견주기 어려운 가격을 뺀 기준)과 숫자가 달라 여기서는 보이지 않는다.
 */
export function PriceOverview({
  summary,
  className,
}: {
  summary: PriceSummary;
  className?: string;
}) {
  const t = useTranslations('common.price');
  const average = summary.avgPrice;
  if (average == null) {
    return (
      <p className={cn('text-body-sm text-text-tertiary', className)}>
        {t('none')}
      </p>
    );
  }
  return (
    <div className={cn('space-y-0.5', className)}>
      <p className="text-price-md tabular-nums">
        {t.rich('averageParts', {
          amount: average,
          nb: (chunks) => <span className="whitespace-nowrap">{chunks}</span>,
        })}
      </p>
      <p className="text-caption text-text-tertiary tabular-nums">
        {t('hospitals', { count: summary.hospitalCount })}
      </p>
    </div>
  );
}
