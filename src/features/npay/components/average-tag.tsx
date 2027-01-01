'use client';

import { ArrowDown, ArrowUp, Equal, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { judgeAgainstAverage } from '@/features/npay/average-verdict';
import { cn } from '@/lib/utils';

const TAG_STYLE = {
  below: { icon: ArrowDown, tone: 'text-positive' },
  above: { icon: ArrowUp, tone: 'text-warning' },
  same: { icon: Equal, tone: 'text-text-secondary' },
  incomparable: { icon: Info, tone: 'text-text-secondary' },
} as const;

/** 줄마다 반복되므로 색 상자 대신 작은 색 글자로 적고, 색만으로 알리지 않게 아이콘과 문장을 함께 쓴다. */
export function AverageTag({
  price,
  average,
  className,
}: {
  price: number;
  average: number | null | undefined;
  className?: string;
}) {
  const t = useTranslations('common.averageTag');
  const verdict = judgeAgainstAverage(price, average);
  if (!verdict) return null;
  const key =
    verdict.kind === 'incomparable'
      ? 'incomparable'
      : verdict.comparison.direction;
  const { icon: Icon, tone } = TAG_STYLE[key];

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-0.5 text-caption-strong tabular-nums',
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {verdict.kind === 'incomparable' ? (
        <>
          {t('incomparable')}
          <span className="sr-only">{t('incomparableDescription')}</span>
        </>
      ) : key === 'same' ? (
        t('same')
      ) : (
        t(key, { percent: verdict.comparison.percent })
      )}
    </span>
  );
}
