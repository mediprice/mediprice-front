'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** 가격 화면마다 평균 가까이에 둔다. */
export function SourceLine({
  dataDate,
  className,
}: {
  dataDate: string | null;
  className?: string;
}) {
  const t = useTranslations('items.header');
  return (
    <p className={cn('text-caption text-text-tertiary', className)}>
      {dataDate
        ? t('sourceWithDate', {
            date: new Date(`${dataDate}T00:00:00+09:00`),
          })
        : t('source')}
    </p>
  );
}
